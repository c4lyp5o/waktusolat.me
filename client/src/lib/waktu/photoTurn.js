// photoTurn.js — which photo a board shows at a given moment. It follows the
// clock rather than a counter, so a board that comes back after the azan
// screen carries on instead of starting again at the first photo.
export const PHOTO_MS = 10_000;

export const photoTurn = (now, count) => Math.floor(now / PHOTO_MS) % count;
