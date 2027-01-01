// ClockNow.jsx — what time it is now, in Malaysia, on every zone page. It reads
// the same corrected clock as the countdown, so a phone set wrong still shows
// the right time. Labelled, because it sits among seven other times.
import { formatTime } from "../lib/waktu/format.js";

export default function ClockNow({ now, inline = false, className = "" }) {
	return (
		<p
			className={`clock-now shrink-0 whitespace-nowrap tabular-nums ${
				inline ? "flex items-baseline gap-2" : "text-right leading-tight"
			} ${className}`}
		>
			<span className={`text-[12px] text-muted ${inline ? "" : "block"}`}>Sekarang</span>
			<time className="text-[22px] leading-tight font-semibold tracking-tight md:text-[26px]">
				{formatTime(now)}
			</time>
		</p>
	);
}
