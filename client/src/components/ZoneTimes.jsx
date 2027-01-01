import { Link } from "react-router";
import useSWR from "swr";
import { mosqueFor } from "../lib/mosques.js";
import { ARC_TOP, arcPoints, dayTrack, SHAPES, STARS } from "../lib/waktu/daytrack.js";
import { areaName, formatCountdown, formatDate, formatTime } from "../lib/waktu/format.js";
import { mytIsoDate } from "../lib/waktu/mytime.js";
import { ADVISORY, ORDER, prayerJawi, prayerLabel } from "../lib/waktu/names.js";
import { dayFor, nextDay } from "../lib/waktu/rows.js";
import { listRows, screenState } from "../lib/waktu/schedule.js";
import { SITE_CONFIG, useSiteNow } from "../lib/waktu/siteClock.js";
import { skyPhase } from "../lib/waktu/sky.js";
import { zoneInfo } from "../lib/zones.js";
import ClockNow from "../web/ClockNow.jsx";
import TimesTable from "./TimesTable.jsx";
import { fetchDays } from "./useZoneSky.js";

const LEAD = {
	countdown: (label) => label,
	"after-isyak": (label) => `${label} esok`,
};

// Set inside the arc, centred: the prayer, the countdown, its azan time.
function Lead({ now, state }) {
	return (
		<section aria-labelledby="lead-title" className="flex flex-col items-center text-center">
			<p id="lead-title" className="text-[17px] font-semibold md:text-2xl">
				<span className="text-accent">{(LEAD[state.kind] ?? LEAD.countdown)(state.label)}</span>{" "}
				dalam
			</p>
			<p className="text-[clamp(2.75rem,12.5vw,7.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] tabular-nums [@media(max-height:620px)]:text-[2.5rem]">
				{formatCountdown(state.target - now)}
			</p>
			<p className="mt-1 text-[15px] text-muted tabular-nums md:mt-2 md:text-lg">
				<span lang="ar" dir="rtl" className="font-jawi">
					{prayerJawi(state.prayer, state.azan)}
				</span>{" "}
				· Azan {state.estimate ? "~" : ""}
				{formatTime(state.azan)}
			</p>
		</section>
	);
}

// On the sheet: a list on a phone, a row of seven from md up. The next
// prayer is filled with the sky (its own .sky, so its text keeps contrast).
function TodayList({ times, rows, sky }) {
	return (
		<ol className="grid gap-0.5 md:grid-cols-7 md:gap-2" aria-label="Waktu solat hari ini">
			{ORDER.map((key) => {
				const state = rows[key];
				const lit = state === "next" || state === "current";
				const tone = lit
					? "sky font-bold"
					: state === "passed"
						? "text-spent"
						: ADVISORY.includes(key)
							? "text-faint"
							: "text-ink";
				return (
					<li
						key={key}
						data-sky={lit ? sky : undefined}
						className={`flex items-baseline justify-between rounded-2xl px-4 py-1 text-[17px] md:flex-col md:items-center md:gap-1 md:py-4 md:text-lg [@media(max-height:620px)]:py-0.5 [@media(max-height:620px)]:text-base ${tone} ${
							ADVISORY.includes(key) || lit ? "" : "font-medium"
						}`}
					>
						<span className="flex items-baseline gap-3 md:gap-2">
							<span>{prayerLabel(key, times[key])}</span>
							<span lang="ar" dir="rtl" className="font-jawi text-[0.9em] font-normal opacity-75">
								{prayerJawi(key, times[key])}
							</span>
						</span>
						<span className="flex items-center gap-3 tabular-nums md:text-[1.75rem] md:font-extrabold md:tracking-[-0.02em]">
							{/* The next prayer breathes: a small dot before its time, clear
							    of the text; still under reduced motion. */}
							{lit && <span className="pulse-dot md:hidden" aria-hidden="true" />}
							{formatTime(times[key])}
						</span>
					</li>
				);
			})}
		</ol>
	);
}

// Subuh/Syuruk and Maghrib/Isyak sit about an hour apart, so on a phone
// their labels collide. Show one of each pair: the next prayer if it is in
// the pair, otherwise the inner one (Syuruk, Maghrib).
const PAIR = { subuh: "syuruk", syuruk: "subuh", maghrib: "isyak", isyak: "maghrib" };
function hiddenOnPhone(key, next) {
	if (!PAIR[key] || key === next) return false;
	return PAIR[key] === next || key === "subuh" || key === "isyak";
}

// The hero: the TV's day track drawn as a half ellipse, the travelled part
// as a wide faint stroke, the sun an outlined disc; the lead sits inside.
// SVG only (no three.js outside /tv).
function DayArc({ now, today, next, children }) {
	const track = dayTrack(now, today);
	const { arc, sun } = track;
	const starry = track.phase === "night" || track.phase === "dawn";
	return (
		<section>
			<div className="relative h-[10.5rem] md:h-[19rem] [@media(max-height:620px)]:h-36">
				<div aria-hidden="true">
					{starry &&
						STARS.map((s) => (
							<span
								key={`${s.x}-${s.y}`}
								className="site-star absolute rounded-full"
								style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
							/>
						))}
					<svg
						className="absolute inset-0 h-full w-full overflow-visible"
						viewBox="0 0 1000 100"
						preserveAspectRatio="none"
						role="presentation"
					>
						<line
							x1="0"
							y1="100"
							x2="1000"
							y2="100"
							stroke="var(--line)"
							strokeWidth="1"
							vectorEffect="non-scaling-stroke"
						/>
						<polyline
							points={arcPoints(arc.from, arc.to, { shape: "ellipse" })}
							fill="none"
							stroke="var(--ink)"
							strokeOpacity={sun ? 0.7 : 0.35}
							strokeWidth="2"
							vectorEffect="non-scaling-stroke"
						/>
						{sun && (
							<polyline
								points={arcPoints(arc.from, arc.to, { until: sun.f, shape: "ellipse" })}
								fill="none"
								stroke="var(--ink)"
								strokeOpacity="0.16"
								strokeWidth="9"
								strokeLinecap="round"
								vectorEffect="non-scaling-stroke"
							/>
						)}
					</svg>
					{sun && (
						<span
							className="absolute h-7 w-7 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-ink bg-accent-fill md:h-10 md:w-10"
							style={{
								left: `${sun.x * 100}%`,
								bottom: `${SHAPES.ellipse(sun.f) * ARC_TOP * 100}%`,
							}}
						/>
					)}
					{!sun && track.nowX !== null && (
						<span
							className="absolute bottom-0 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-faint"
							style={{ left: `${track.nowX * 100}%` }}
						/>
					)}
				</div>
				<div className="absolute inset-x-0 bottom-[7%]">{children}</div>
			</div>
			<ol aria-hidden="true" className="relative mt-2 h-5 text-[13px] md:text-sm">
				{track.ticks.map((t) => (
					<li
						key={t.key}
						className={`absolute -translate-x-1/2 whitespace-nowrap ${t.key === next ? "font-bold text-accent" : "text-faint"} ${
							hiddenOnPhone(t.key, next) ? "max-md:hidden" : ""
						}`}
						style={{ left: `${t.x * 100}%` }}
					>
						{prayerLabel(t.key, today.times[t.key])}
					</li>
				))}
			</ol>
		</section>
	);
}

// A well-known mosque of the zone's state: a real, credited photograph.
function StateMosque({ negeri }) {
	const m = mosqueFor(negeri);
	if (!m) return null;
	return (
		<figure className="mt-12">
			<img
				src={m.src}
				width={m.width}
				height={m.height}
				alt={m.name}
				loading="lazy"
				className="aspect-[4/3] w-full rounded-2xl object-cover md:aspect-[21/9]"
			/>
			<figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
				<span className="text-[17px] text-ink">{m.name}</span>
				<span className="text-[13px] text-faint">
					Foto:{" "}
					<a
						href={m.page}
						target="_blank"
						rel="noreferrer"
						className="underline-offset-2 hover:underline"
					>
						{m.creator}
					</a>
					,{" "}
					<a
						href={m.licenseUrl}
						target="_blank"
						rel="noreferrer"
						className="underline-offset-2 hover:underline"
					>
						{m.license}
					</a>
					, Wikimedia Commons
				</span>
			</figcaption>
		</figure>
	);
}

export default function ZoneTimes({ zone, changeZone, temaButton }) {
	const info = zoneInfo(zone);
	const now = useSiteNow();
	const { data: days, error } = useSWR(info ? `/api/v1/waktusolat/week/${zone}` : null, fetchDays);

	if (!info) {
		return (
			<main className="mx-auto max-w-6xl px-4 py-16 md:px-6">
				<h1 className="text-3xl font-semibold">Zon tidak dijumpai</h1>
				<p className="mt-3 text-lg text-muted">
					Kod zon "{zone.toUpperCase()}" tiada dalam senarai JAKIM.
				</p>
				<Link to="/?pilih" className="mt-6 inline-block text-lg font-semibold text-accent">
					Pilih zon anda
				</Link>
			</main>
		);
	}

	const found = days?.length ? dayFor(days, now) : null;
	const header = (
		<header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 md:flex md:items-start md:justify-between md:gap-x-6">
			<div className="min-w-0 self-center">
				{/* The state is the title; the full area list (often long) follows.
				    On a phone: three short lines so all seven times fit above the
				    bottom bar (state shortened to "WP …", areas on one line). */}
				<h1 className="text-[clamp(1.05rem,5vw,1.25rem)] leading-tight font-semibold tracking-tight md:text-3xl">
					<span className="md:hidden">{info.negeri.replace("Wilayah Persekutuan", "WP")}</span>
					<span className="hidden md:inline">{info.negeri}</span>
				</h1>
				<p className="mt-1 hidden max-w-2xl text-[17px] text-muted md:block">
					{areaName(info.name)} <span className="text-faint">· {zone.toUpperCase()}</span>
				</p>
			</div>
			<div className="flex shrink-0 items-center gap-2">
				<p className="mr-3 hidden text-[15px] text-muted md:block md:text-right">
					{formatDate(now)}
					{found?.day.hijri && (
						<>
							<br />
							{found.day.hijri}
						</>
					)}
				</p>
				<ClockNow now={now} className="mr-3 hidden md:block" />
				{temaButton}
				{changeZone}
			</div>
			{/* Phone only: area and date under the title, the clock at their right. */}
			<div className="col-span-2 mt-1 flex items-end justify-between gap-4 md:hidden">
				<div className="min-w-0">
					<p className="truncate text-[15px] text-muted">
						<span className="text-faint">{zone.toUpperCase()} · </span>
						{areaName(info.name)}
					</p>
					<p className="mt-0.5 text-[13px] text-faint [@media(max-height:620px)]:hidden">
						{formatDate(now)}
						{found?.day.hijri ? ` · ${found.day.hijri}` : ""}
					</p>
				</div>
				<ClockNow now={now} />
			</div>
		</header>
	);

	if (!found) {
		return (
			<main className="mx-auto max-w-6xl px-4 py-10 md:px-6">
				{header}
				<p className="mt-12 text-lg text-muted">
					{error
						? "Waktu solat untuk zon ini belum tersedia. Cuba sebentar lagi."
						: "Memuatkan waktu solat…"}
				</p>
			</main>
		);
	}

	const { day: today, estimate } = found;
	const state = screenState(now, today, estimate ? null : nextDay(days, today), SITE_CONFIG);
	const shown = estimate ? { ...state, estimate: true } : state;
	const { rows, times } = listRows(now, today, state);

	const sky = skyPhase(now, today);

	return (
		// The sky over the zone right now: a flat field of its colour, the
		// whole page down to the sheet (the navbar above takes it too).
		<main className="sky" data-sky={sky}>
			<div className="mx-auto max-w-6xl px-4 pt-4 md:px-6 md:pt-10">
				{header}
				<div className="mx-auto mt-3 max-w-4xl md:mt-8 [@media(max-height:620px)]:mt-1">
					<DayArc now={now} today={today} next={state.kind === "after-isyak" ? null : state.prayer}>
						<Lead now={now} state={shown} />
					</DayArc>
				</div>
			</div>
			<div className="sheet mt-3 rounded-t-[28px] md:mt-10 md:rounded-t-[40px]">
				<div className="mx-auto max-w-6xl px-3 pt-3 pb-16 md:px-6 md:pt-8">
					<TodayList times={times} rows={rows} sky={sky} />
					<div className="px-1 md:px-0">
						<StateMosque negeri={info.negeri} />
						<TimesTable zone={zone} todayIso={mytIsoDate(now)} />
						<p className="mt-10 text-[15px] text-muted">
							Waktu ini di TV masjid anda, bersama program masjid?{" "}
							<Link to="/m/baru" className="font-semibold text-ink underline underline-offset-2">
								Daftar masjid, percuma
							</Link>
						</p>
					</div>
				</div>
			</div>
		</main>
	);
}
