# Spec: `tema-bundles`

Module 6 of the [capability map](CAPABILITY-MAP.md). Status: **built 2026-11-23**. Supersedes the "TV themes" section of [SPEC-redesign.md](SPEC-redesign.md) (one layout, three themes, TV only) and the "landscape only" decision in the capability map.

## Objective

One **tema** per mosque and per visitor, and that tema paints every surface: the website, the landscape TV and the tall panel. A mosque picks the board for its hall; a visitor who prefers the printed almanac reads a printed almanac.

**The one idea:** a tema is a palette plus **one layout per surface**. Layouts are a shared pool; a tema only points at one. Adding a tema is a token file and three names — no new component, no second list of ids anywhere.

**Not in this module:** a per-surface tema (a mosque cannot mix Papan on TV with Takwim on the web), user accounts, and any tema the registry does not name.

## Decisions

1. **One registry.** `shared/temas.js` is imported by the client and the server (through the Vite alias and `fs.allow`, and `COPY shared` in the image). A value valid on one side is valid on both; there is no second list to drift.
2. **A tema owns:** `id`, `name`, `note` (one line, shown in the pickers), `mode` (`auto` follows the system light/dark setting; `fixed` ignores it), `web` (whether the site has a page for it), `swatch` (three colours for the pickers' drawings; `webSwatch` and `webNote` when the site looks unlike the board), and `tv.layout` with `tvPortrait.layout`, or `tv: null`.
3. **Layouts are a pool**, not a property of a tema: `ellipse` (the sky screen with the day track), `malam` (draft TV 02: one column of times beside the countdown), `jalur` (draft TV 03: the answer with the day band under it), `dail` (draft TV 07: a ring beside the printed day), `kaca` (draft TV 04: the photograph, the veil, the glass panel), `program` (draft TV 08: the answer, the grid, the programme sheet), `sorotan` (draft TV 06: one lamp, one number), `senyap` (draft TV 10: nothing but the number), `papan` (the board: masthead, one huge answer, seven columns with jawi) and `potret` (the tall panel, used by every tema in portrait). A tema names one per surface; two temas may share one, and one tema may use different ones per surface.
4. **Surfaces, not devices.** A tall viewport (`surfaceOf(w, h)`, square counts as landscape) gets the portrait layout on the TV routes. The website's own responsive layout is separate and stays CSS.
5. **Thirteen temas, 2027-01-02** (fifteen on 2026-11-23). The site has six: Langit (sky, `auto`, default), Takwim, Jalur, Poster, Mihrab and Kad. The TV has ten: Langit, Takwim, Malam, Jalur, Dail, Kaca, Program, Sorotan, Senyap and Papan. Dail, Kaca and Papan lost their site pages, which were the almanak page in other colours; Jalur's was too, and is now a page of its own that follows its board. Malam left the site because Jalur is the same dark amber look with more to say. Siang and Editorial were removed: they had no board and too little of their own on the site. Poster, Mihrab and Kad have `tv: null`: as boards they only ever drew Langit.
6. **The website has six zone pages** (`client/src/web/layouts`). Langit is the sky page (`ZoneTimes.jsx`), Takwim has the almanak page (`ZoneAlmanak.jsx`), and Jalur, Poster, Mihrab and Kad have one each. All end with the week or month table and run the same data path — `siteClock.js`, `rows.js`, `schedule.js`, `TimesTable.jsx` — so no two can disagree on a time. The two controls (Tema, Tukar zon) sit top right on every page.
7. **The sky belongs to Langit.** `SkySheet`, the navbar band and `Landing` paint sky only when the active tema is Langit; a printed tema starts at its own ground colour. No half-painted page is possible.
8. **Picking on the site:** the **Tema** button on a zone page opens a native `<dialog>` of cards built from `WEB_TEMAS`. Picking applies `data-tema` on `<html>`, stores `waktu:tema`, and fires a bubbling `waktu:tema` event on `document`; the page, the navbar and the sheet re-render from it. **No reload.** Precedence stays: URL `?tema=` > remembered > the device's default (`PHONE_TEMA`, Jalur, on a phone; `DEFAULT_TEMA`, Langit, elsewhere).
9. **Picking on the TV:** the mosque editor's Tetapan shows one card per tema with a board (`TV_TEMAS`), each drawing both screens the tema owns (landscape and tall panel). The TV applies a saved change within 60 s through the poll it already does, with no reload. A zone-only TV picks in the URL: `/tv/wly01?tema=papan`.
10. **Validation:** `tema` is a mosque field; anything not in `TV_TEMAS` is a `400` with `field: "tema"`. On the site, an id with no page (`web: false`) resolves to Langit instead of painting an unstyled page — enforced in `resolveTema` and again in the pre-paint script.
11. **Fixed temas and dark mode:** `mode: "fixed"` means one light. `client/index.html` reads the modes from the registry before first paint, so a printed tema never flashes dark and never follows `prefers-color-scheme`.
12. **Fonts** are self-hosted and load with the tema's chunk: Reem Kufi for Papan, Newsreader for the TV numbers and the almanak's headlines, Bricolage and Noto Naskh site-wide.

## Files

| What | Where |
| --- | --- |
| Registry (ids, names, modes, swatches, layout names) | `shared/temas.js` |
| Site palettes | `client/src/web/themes/{langit,takwim,jalur,poster,mihrab,kad}.css` |
| Almanak page layout (leaders, rules) | `client/src/web/almanak.css` |
| Zone pages | `client/src/components/ZoneTimes.jsx`, `ZoneAlmanak.jsx` |
| Tema resolution, apply, event | `client/src/lib/tema.js`, `lib/useTemaId.js` |
| Site picker | `client/src/components/TemaMenu.jsx` |
| TV layouts | `client/src/tv/layouts/{ellipse,papan-layout,potret}.css` + `{PapanScreen,PortraitScreen}.jsx` |
| TV palettes | `client/src/tv/themes/{langit,takwim,papan}.{css,js}` |
| Surfaces | `client/src/tv/surface.js`, `useTv.js` |
| Editor picker | `client/src/mosque/TemaPicker.jsx` |
| Contrast gate | `scripts/contrast.mjs` |
| Tests | `tests/tema-registry.test.js`, `tema-resolve.test.js`, `tv-surface.test.js`, `mosques.test.js` |

## Checks

- **Contrast:** every text token against every ground it is set on, for each tema block (site and TV) and each sky phase, **4.5:1 minimum**. Run by `node scripts/contrast.mjs`; 336 pairs, 0 failures at 2027-01-02.
- **Registry:** every tema has a page or a board, every board names a layout for both screens, the site card shows the page's own ground; every tema has a six-digit swatch, and every `web: true` id resolves on the site; unknown ids never win.
- **Surfaces:** `surfaceOf` is pure and tested (square = landscape, junk = landscape).
- **API:** every tema with a board is accepted by create and patch; anything else is `400`.
- **By eye, per release:** three temas × three surfaces (site, TV landscape, TV panel), plus the solat state and the picker sheets, at 390, 1280, 1920 and 1080×1920.
