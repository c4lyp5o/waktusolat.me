import { expect, test } from "bun:test";
import { PHOTO_MS, photoTurn } from "../client/src/lib/waktu/photoTurn.js";

test("a new photo every 10 seconds, each one in turn, then round again", () => {
	const start = 15 * PHOTO_MS * 1000;
	expect(PHOTO_MS).toBe(10_000);
	expect(photoTurn(start, 15)).toBe(0);
	expect(photoTurn(start + 9_999, 15)).toBe(0);
	expect(photoTurn(start + 10_000, 15)).toBe(1);
	expect(photoTurn(start + 15 * PHOTO_MS, 15)).toBe(0);
});
