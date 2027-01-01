// zoneMemory.js — the visitor's zone, remembered so `/` shows their times
// with zero taps. Guarded: blocked storage simply means no memory.

const KEY = "waktu:zone:2027";
const OLD_KEY = "waktu:zone";
const ZONE_CODE = /^[a-z]{3}\d{2}$/;

// JAKIM gave these codes to other or smaller areas (January 2027). A zone
// saved under the old meaning may be the wrong place now, so the visitor is
// asked again instead of being shown another area's times.
const REUSED_CODES = /^(sgr0[1-3]|swk0[1-9]|ngs02|phg02)$/;

const read = (storage, key) => {
	try {
		const code = String(storage.getItem(key) ?? "").toLowerCase();
		return ZONE_CODE.test(code) ? code : null;
	} catch {
		return null;
	}
};

export function loadZone(storage) {
	const code = read(storage, KEY);
	if (code) return code;
	const old = read(storage, OLD_KEY);
	return old && !REUSED_CODES.test(old) ? old : null;
}

// True when the visitor had a zone that must be chosen again.
export const mustRepick = (storage) =>
	!read(storage, KEY) && REUSED_CODES.test(read(storage, OLD_KEY) ?? "");

export function saveZone(storage, code) {
	try {
		storage.setItem(KEY, String(code).toLowerCase());
	} catch {
		// Storage blocked: the zone is just not remembered.
	}
}
