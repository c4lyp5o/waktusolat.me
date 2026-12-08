import { createServer } from "node:http";
import { apollo, gql } from "@elysiajs/apollo";
import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import { Server } from "socket.io";
import { Zones } from "./controllers/library.js";
import { apolloResolvers } from "./graphql/apollo.js";
import { SDL } from "./graphql/schema/index.js";
import apiRoutes from "./routes/api.js";
import {
	CHAT_BURST,
	CHAT_REFILL_PER_SEC,
	MAX_NAME_LENGTH,
	MAX_SOCKET_PAYLOAD_BYTES,
	TokenBucket,
	TYPING_MIN_INTERVAL_MS,
	validateChatMessage,
} from "./utils/chatLimits.js";
import { describeTrustedProxies, resolveClientIp } from "./utils/clientIp.js";
import { CLIENT_IP_HEADER } from "./utils/clientIpHeader.js";
import logger from "./utils/logger.js";
import { isRateLimited, RateLimiter } from "./utils/rateLimit.js";
import { readBody } from "./utils/readBody.js";
import { startTimesRefresher } from "./utils/timesRefresh.js";

const PORT = process.env.PORT || 5000;
const limiter = new RateLimiter(100, 60_000);

// Self-healing prayer-times refresh: daily check, refetch stale zones from
// JAKIM in the background (see utils/timesRefresh.js).
startTimesRefresher(Zones);

const app = new Elysia()
	.use(cors())
	// rate limit API + GraphQL (In-Memory, per client IP resolved by the bridge)
	.onBeforeHandle(({ request, set }) => {
		if (!isRateLimited(new URL(request.url).pathname)) return;
		const key = request.headers.get(CLIENT_IP_HEADER) || "unknown";
		if (!limiter.allow(key)) {
			set.status = 429;
			return { message: "Too Many Requests" };
		}
	})
	// GraphQL
	.use(
		apollo({
			path: "/graphql",
			typeDefs: gql`${SDL}`,
			resolvers: apolloResolvers,
			enablePlayground: process.env.NODE_ENV !== "production",
		}),
	)
	// REST API
	.use(apiRoutes)
	// Static files + SPA fallback, served manually.
	// (In this Elysia build the `.get("*")` catch-all shadows @elysiajs/static
	// routes, so a plugin would serve nothing. We resolve files ourselves and
	// only fall back to index.html for actual client-side routes.)
	.get("*", async ({ request, set }) => {
		const publicDir = `${import.meta.dir}/public`;
		const url = new URL(request.url);
		const pathname = url.pathname;

		// Serve a real file when one exists under public/ (JS/CSS/fonts,
		// favicon, robots.txt, …). Guards against path traversal.
		if (pathname !== "/") {
			const candidate = `${publicDir}${pathname}`;
			if (candidate.startsWith(`${publicDir}/`)) {
				const file = Bun.file(candidate);
				if (await file.exists()) return file;
			}
		}

		// Otherwise it's a client-side route → index.html.
		const index = Bun.file(`${publicDir}/index.html`);
		if (await index.exists()) return index;

		set.status = 404;
		return { error: "Not found" };
	});

// ---- socket.io chat (attached to a node:http host server) ----
// Elysia's app object is a Web-Standards fetch handler, so we host it on a
// node:http server and attach socket.io to the SAME server. socket.io owns
// anything under /socket.io; everything else is bridged to Elysia.
// This transports chat over HTTP long-polling by default (resilient to
// proxies/CSPs that block the WebSocket upgrade) with an automatic upgrade
// to WebSocket when it's available.
const users = new Map(); // socket.id -> name

const httpServer = createServer((req, res) => {
	// Let socket.io handle its own transport endpoints.
	if (req.url?.startsWith("/socket.io")) return;

	(async () => {
		try {
			const method = req.method || "GET";
			// Capped at MAX_BODY_BYTES; overflow rejects with a 413 (below).
			const body = await readBody(req);
			const url = `http://${req.headers.host || "localhost"}${req.url}`;
			const headers = new Headers();
			for (const [k, v] of Object.entries(req.headers)) {
				if (v) headers.set(k, v);
			}
			// Overwrites any client-sent value. The ez standard rule in
			// utils/clientIp.js: X-Forwarded-For only from a trusted proxy
			// (TRUSTED_PROXIES, default private), walked from the right.
			headers.set(
				CLIENT_IP_HEADER,
				resolveClientIp(req.socket.remoteAddress, req.headers["x-forwarded-for"]) ?? "unknown",
			);
			const request = new Request(url, {
				method,
				headers,
				body: method === "GET" || method === "HEAD" ? undefined : body,
			});
			const response = await app.fetch(request);
			const responseHeaders = {};
			response.headers.forEach((value, key) => {
				responseHeaders[key] = value;
			});
			res.writeHead(response.status, responseHeaders);
			const data = response.body ? Buffer.from(await response.arrayBuffer()) : Buffer.alloc(0);
			res.end(data);
		} catch (error) {
			if (error.status === 413) {
				if (!res.headersSent) {
					res.writeHead(413, { "content-type": "text/plain", connection: "close" });
				}
				res.end("Payload Too Large");
				return;
			}
			logger.error("[http] bridge error:", error);
			if (!res.headersSent) {
				res.writeHead(500, { "content-type": "text/plain" });
			}
			res.end("Internal Server Error");
		}
	})();
});

const io = new Server(httpServer, {
	path: "/socket.io",
	cors: { origin: "*" },
	maxHttpBufferSize: MAX_SOCKET_PAYLOAD_BYTES,
});

io.on("connection", (socket) => {
	// Per-socket abuse limits (see utils/chatLimits.js).
	const chatBucket = new TokenBucket(CHAT_BURST, CHAT_REFILL_PER_SEC);
	let lastTyping = 0;

	socket.on("join", (payload) => {
		const name = String(payload?.name || "Anon").slice(0, MAX_NAME_LENGTH);
		socket.data.name = name;
		users.set(socket.id, name);
		logger.info(`[ws] ${name} joined. Total users: ${users.size}`);
		io.emit("system", {
			username: "system",
			message: `${name} menyertai sembang. ${users.size} dalam talian.`,
		});
		io.emit("users", { list: [...users.values()] });
	});

	socket.on("chat", (text) => {
		const result = validateChatMessage(text);
		if (!result.ok) {
			socket.emit("error", { message: result.error });
			return;
		}
		if (!chatBucket.take()) {
			socket.emit("error", { message: "You are sending messages too fast. Please wait a moment." });
			return;
		}
		// Message body carries no name — the client renders the author in the
		// bubble header. Prepending "Name: " here would double it up.
		io.emit("chat", { username: socket.data.name || "Anon", message: result.message });
	});

	socket.on("typing", () => {
		const now = Date.now();
		if (now - lastTyping < TYPING_MIN_INTERVAL_MS) return; // silently drop
		lastTyping = now;
		// broadcast to everyone except the sender
		socket.broadcast.emit("typing", { username: socket.data.name || "Anon" });
	});

	socket.on("disconnect", () => {
		const nickname = users.get(socket.id);
		if (nickname) {
			users.delete(socket.id);
			io.emit("system", {
				username: "system",
				message: `${nickname} meninggalkan sembang. ${users.size} dalam talian.`,
			});
			io.emit("users", { list: [...users.values()] });
			logger.info(`[ws] ${nickname} left. Total users: ${users.size}`);
		}
	});
});

logger.info(`[app] ${describeTrustedProxies()}`);

httpServer.listen(PORT, () => {
	logger.info(
		`[app] waktusolat.me is running on port ${PORT}. Running in ${process.env.NODE_ENV ? process.env.NODE_ENV : "production"} mode.`,
	);
	logger.info(`[graphql] GraphQL API is running on http://localhost:${PORT}/graphql`);
	logger.info(`[ws] Chat is running on http://localhost:${PORT}/socket.io`);
});

// No `export default app`: Bun auto-serves a default export that has a
// fetch() method, which started a second, unbridged server on :3000 that
// bypassed the client-IP overwrite and the body cap.
