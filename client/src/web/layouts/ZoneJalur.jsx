// ZoneJalur.jsx — /times/:zone in Jalur: the TV board of the same name, held in
// the hand. Green-black, one amber, the countdown thin and wide, and the whole
// day as one band from night through dawn and dusk to night. The band carries
// the five prayers; Imsak and Syuruk are the quiet line under it.
import { Link } from "react-router";
import DayRibbon from "../../components/DayRibbon.jsx";
import TimesTable from "../../components/TimesTable.jsx";
import { areaName, formatCountdown, formatDate, formatTime } from "../../lib/waktu/format.js";
import { mytIsoDate } from "../../lib/waktu/mytime.js";
import { ADVISORY, prayerJawi, prayerLabel } from "../../lib/waktu/names.js";
import ClockNow from "../ClockNow.jsx";
import { useZoneSchedule } from "../useZoneSchedule.js";

const PAGE = "jalur mx-auto max-w-5xl px-5 pt-5 pb-12 md:px-8 md:pt-10";

export default function ZoneJalur({ zone, changeZone, temaButton }) {
	const { info, now, today, shown, rows: list, error } = useZoneSchedule(zone);

	if (!info) {
		return (
			<main className={PAGE}>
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

	const head = (
		<header className="jalur-head">
			<h1 className="jalur-title">
				<span className="md:hidden">{info.negeri.replace("Wilayah Persekutuan", "WP")}</span>
				<span className="hidden md:inline">{info.negeri}</span>
			</h1>
			<div className="flex gap-2 justify-self-end">
				{temaButton}
				{changeZone}
			</div>
			<div className="jalur-meta">
				<div className="min-w-0">
					<p className="truncate md:whitespace-normal">
						{zone.toUpperCase()} · {areaName(info.name)}
					</p>
					<p className="text-faint">
						{formatDate(now)}
						{today?.hijri && ` · ${today.hijri}`}
					</p>
				</div>
				{/* On a phone the band, right below, already carries the time. */}
				<ClockNow now={now} className="hidden md:block" />
			</div>
		</header>
	);

	if (!today) {
		return (
			<main className={PAGE}>
				{head}
				<p className="mt-10 text-lg text-muted">
					{error
						? "Waktu solat untuk zon ini belum tersedia. Cuba sebentar lagi."
						: "Memuatkan waktu solat…"}
				</p>
			</main>
		);
	}

	const about = shown.estimate ? "~" : "";
	return (
		<main className={PAGE}>
			{head}

			<section className="jalur-lead" aria-label={`${shown.label} dalam`}>
				<p className="jalur-name">
					<b>{shown.label}</b> dalam
				</p>
				<p className="jalur-count">{formatCountdown(shown.target - now)}</p>
				<p className="jalur-azan">
					<span lang="ar" dir="rtl" className="font-jawi">
						{prayerJawi(shown.prayer, shown.azan)}
					</span>{" "}
					· Azan {about}
					{formatTime(shown.azan)}
				</p>
			</section>

			<DayRibbon times={list.times} now={now} variant="web" estimate={shown.estimate} />

			<dl className="jalur-advisory">
				{ADVISORY.map((key) => (
					<div key={key}>
						<dt>{prayerLabel(key, list.times[key])}</dt>
						<dd>
							{about}
							{formatTime(list.times[key])}
						</dd>
					</div>
				))}
			</dl>

			<TimesTable zone={zone} todayIso={mytIsoDate(now)} className="mt-10" />
		</main>
	);
}
