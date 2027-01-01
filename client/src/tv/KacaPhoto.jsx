// KacaPhoto.jsx — the wall behind the Kaca board: one mosque from each state,
// a new one every 10 seconds (the site's own photos, credited on /about).
//
// A photo is shown only once it has loaded, so a slow line or an offline TV
// keeps the picture it has. The one before stays underneath while the new one
// fades in. Decorative: it carries no information the text does not.
import { useEffect, useState } from "react";
import { photoTurn } from "../lib/waktu/photoTurn.js";

const PHOTOS = Object.values(
	import.meta.glob("../assets/mosques/*.webp", { eager: true, import: "default" }),
);

export default function KacaPhoto({ now }) {
	const turn = photoTurn(now, PHOTOS.length);
	const [stack, setStack] = useState([]);

	useEffect(() => {
		const img = new Image();
		img.onload = () => {
			setStack((s) => (s.at(-1) === turn ? s : [...s.slice(-1), turn]));
			// Fetch the next one now, so it is ready on time.
			new Image().src = PHOTOS[(turn + 1) % PHOTOS.length];
		};
		img.src = PHOTOS[turn];
		return () => {
			img.onload = null;
		};
	}, [turn]);

	return stack.map((i) => (
		<img key={i} className="tv-photo" src={PHOTOS[i]} alt="" aria-hidden="true" />
	));
}
