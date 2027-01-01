// S0: one registry for tema ids, shared by the client and the server.
// The value is only useful if both sides agree, so this test pins the
// registry shape; `parseConfig` honouring it is proven with the parser.

import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { TEMAS as CLIENT_TEMAS, parseConfig } from "../client/src/lib/waktu/config.js";
import { DEFAULT_TEMA, isTema, TEMA_IDS, TEMAS, TV_TEMAS, WEB_TEMAS } from "../shared/temas.js";

describe("tema registry", () => {
	test("ids are unique, non-empty and frozen", () => {
		expect(Array.isArray(TEMAS)).toBe(true);
		expect(TEMA_IDS.length).toBeGreaterThan(0);
		expect(new Set(TEMA_IDS).size).toBe(TEMA_IDS.length);
		for (const id of TEMA_IDS) expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
		expect(Object.isFrozen(TEMAS)).toBe(true);
	});

	test("every tema has a name, a mode the CSS can honour, and a web flag", () => {
		for (const tema of TEMAS) {
			expect(typeof tema.name).toBe("string");
			expect(tema.name.length).toBeGreaterThan(0);
			expect(["auto", "fixed"]).toContain(tema.mode);
			expect(typeof tema.web).toBe("boolean");
			// Shown somewhere: a tema with neither a page nor a board is dead weight.
			expect(tema.web || Boolean(tema.tv)).toBe(true);
		}
	});

	test("the default is one of the ids", () => {
		expect(TEMA_IDS).toContain(DEFAULT_TEMA);
		expect(isTema(DEFAULT_TEMA)).toBe(true);
		expect(isTema("nope")).toBe(false);
	});

	test("every web tema is a tema, with a page for it", () => {
		expect(WEB_TEMAS.length).toBeGreaterThan(0);
		for (const id of WEB_TEMAS) expect(TEMA_IDS).toContain(id);
		expect(WEB_TEMAS).toEqual(["langit", "takwim", "malam", "poster", "mihrab", "kad"]);
	});

	test("a mosque can only choose a tema that has a board of its own", () => {
		expect(TV_TEMAS).toEqual(TEMAS.filter((t) => t.tv).map((t) => t.id));
		for (const id of ["poster", "mihrab", "kad"]) expect(TV_TEMAS).not.toContain(id);
		for (const id of TV_TEMAS) {
			const css = new URL(`../client/src/tv/themes/${id}.css`, import.meta.url);
			expect([id, existsSync(css)]).toEqual([id, true]);
		}
	});

	test("the site's card shows the page's own colours", () => {
		for (const t of TEMAS.filter((x) => x.web && x.mode === "fixed")) {
			const css = readFileSync(
				new URL(`../client/src/web/themes/${t.id}.css`, import.meta.url),
				"utf8",
			);
			const ground = (t.webSwatch ?? t.swatch).ground;
			expect([t.id, css.match(/--ground:\s*(#\w+)/)[1]]).toEqual([t.id, ground]);
		}
	});

	test("every board names a layout for both screens", () => {
		for (const t of TEMAS) {
			if (t.tv) expect([t.tv.layout, t.tvPortrait.layout].every(Boolean)).toBe(true);
			expect(t.swatch.ground).toMatch(/^#[0-9a-f]{6}$/i);
			expect(t.swatch.ink).toMatch(/^#[0-9a-f]{6}$/i);
			expect(t.swatch.accent).toMatch(/^#[0-9a-f]{6}$/i);
		}
	});
});

describe("parseConfig tema", () => {
	test("accepts every tema with a board", () => {
		for (const id of TV_TEMAS) {
			const params = new URLSearchParams(`tema=${id}`);
			expect(parseConfig(params, "production").tema).toBe(id);
		}
	});

	test("an unknown, missing or site-only id falls back to the default", () => {
		expect(parseConfig(new URLSearchParams("tema=nope"), "production").tema).toBe(DEFAULT_TEMA);
		expect(parseConfig(new URLSearchParams("tema=poster"), "production").tema).toBe(DEFAULT_TEMA);
		expect(parseConfig(new URLSearchParams(""), "production").tema).toBe(DEFAULT_TEMA);
	});

	test("the client reads the same registry, not a copy", () => {
		expect(CLIENT_TEMAS).toBe(TV_TEMAS);
	});
});

// Jalur's board once drew the coming prayers' times in the site's ink: dark
// green on black. The contrast script only reads palettes, not who uses them.
test("the day ribbon on the TV uses the board's ink", () => {
	const css = readFileSync(new URL("../client/src/web/ribbon.css", import.meta.url), "utf8");
	expect(css).toMatch(/\.ribbon-tv \{[^}]*--ink: var\(--text\)/);
});
