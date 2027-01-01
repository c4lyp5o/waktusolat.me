# waktusolat.me

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)
[![Bun](https://img.shields.io/badge/Bun-%23000000.svg?style=flat&logo=bun&logoColor=white)](https://bun.sh)

In the name of Allah, the gracious, the merciful.
This is waktusolat.me frontend and backend. Only serves prayer time for Malaysian districts. Currently not thinking of supporting other places.

Working on it? [DEVELOPER.md](DEVELOPER.md) has the commands, the layout, the tests and the release flow. Agents get the same rules in [AGENTS.md](AGENTS.md).

## 🚀 Quick Start

### Prerequisites
- [Bun](https://bun.sh) installed
- [Docker](https://www.docker.com/) (optional, for containerization)

### Local Development
```bash
# Install server + client dependencies
bun run install-all

# Fetch this year's prayer times from JAKIM into data/times/ (optional —
# the server also fills missing zones in the background ~5s after start)
bun run get-times

# Start client (Vite) + server (watch mode)
bun dev

# Run the test suite
bun run test
```

### Configuration

Set in `.env` (Bun loads it automatically) or the container environment. See `.env.example`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | HTTP port |
| `DB_PATH` | `./db/visitors.sqlite` | sqlite visitor DB |
| `ADMIN_API_KEY` | _(empty)_ | Secret for admin routes, sent as `x-api-key`. Empty = admin routes always `401`. Generate with `openssl rand -hex 32`. |
| `TZ` | — | Must be `Asia/Kuala_Lumpur`: "today" is resolved in local time (the Docker image sets it). |
| `NODE_ENV` | `production` | `production` disables the GraphQL playground |

### Docker

```bash
cp compose.example.yml compose.yml
cp .env.example .env
mkdir -p waktusolat-data/storage waktusolat-data/times && sudo chown -R 1000:1000 waktusolat-data
docker compose up -d
```

Set `ADMIN_API_KEY` in `.env` first. Then open http://localhost:5000. The example runs the published image and persists two folders:

| Host | Container | Contents |
| --- | --- | --- |
| `./waktusolat-data/storage` | `/app/storage` | sqlite visitor DB (`DB_PATH=/app/storage/visitors.sqlite`) |
| `./waktusolat-data/times` | `/app/data/times` | prayer times fetched from JAKIM |

Do **not** bind-mount `/app/db` or `/app/data` as a whole: they contain code (`db/db.js`, `data/getter.js`) and tracked Quran/hadith JSON.

The container runs as **`bun` (uid 1000)**, not root, so the folders must be owned by 1000:1000, or the app starts but cannot open the visitor DB.

### Run behind a reverse proxy

waktusolat.me works behind any reverse proxy (Traefik, Caddy, nginx, a cloud load balancer) or none. Point the proxy at port 5000 of the container.

- **HTTPS**: serve it over HTTPS. Nothing in the app needs a setting for it.
- **Client IP**: nothing to set for a proxy on the same Docker network or LAN. waktusolat.me reads `X-Forwarded-For` from private and loopback peers (`TRUSTED_PROXIES=private`, the default). For a proxy elsewhere, set `TRUSTED_PROXIES` to its address or subnet; `none` turns forwarding headers off.
- **Close the port**: with a proxy in front, don't publish port 5000 to the network. Remove `ports:` or bind it to `127.0.0.1`. Otherwise someone can reach waktusolat.me around the proxy and choose their own IP.
- **Secrets.** Keep `ADMIN_API_KEY` in the server's environment, not in the image. `.env` is in `.dockerignore`, so nothing in it can be baked into a published image; the staging build gets what it needs as a build argument, not as a file.
- **Prayer data.** Zone files are fetched from JAKIM at runtime, never at build time. The server checks every 6 hours and refetches any zone whose data no longer covers today. JAKIM publishes one year at a time, so for a day or two around 1 January the last known day is served until the new year is published.

## 🎨 Tema (the site's look)

One tema per visitor, chosen from the **Tema** button on the zone page (or `?tema=<id>`) and remembered in `localStorage`:

- **Langit** (default on tablets and desktops) — the page takes the colour of the sky over the zone; the only tema with the sky and the sun arc. Follows the system light/dark setting.
- **Takwim** — the printed almanac: cream paper, black ink, one red. Fixed colours.
- **Jalur** (default on phones) — the whole day as one band, night through dawn and dusk to night, with the prayers marked on it: green-black, one amber, a thin wide countdown. Fixed colours.
- **Kad** — cards on a quiet page: one deep-green hero for the next prayer, six white cards for the rest.
- **Mihrab** — a deep green page with one gold arch holding the answer.
- **Poster** — a kraft sheet in two inks: black rules, one red, the azan time set as the poster's headline.

Takwim is the almanak page (`/times/:zone` printed: masthead, one answer with its countdown, the seven times as dotted leaders, then the week or month); Langit, Jalur, Poster, Mihrab and Kad have their own (`shared/temas.js` → `webLayout` → `client/src/web/layouts`). Picking a tema swaps the page in place, no reload.

A mosque's TV tema is chosen separately, in the [mosque editor](#-mosque-endpoints), from the temas that have a board:

- **Langit**, **Takwim** and **Jalur** — the same three looks, drawn for a hall (Takwim's board is its night side: dark with one red).
- **Malam** — near-black with warm amber, the seven times as a quiet column beside the countdown.
- **Dail** — white, one blue: the day as a ring, the seven times printed beside it.
- **Kaca** — a photograph behind glass, cream ink and gold.
- **Papan** — the mosque board: deep green and gold, Reem Kufi.
- **Program** — the day's grid plus the week's programmes beside it.
- **Sorotan** — a black room, one warm spotlight on an enormous countdown, the times along the floor.
- **Senyap** — the quietest board: no rules, no boxes, no glow, one number.

The registry, `shared/temas.js`, says which exist where: `web: false` has no site page, `tv: null` has no board.

## 📺 Paparan TV (mosque TV display)

A full-screen prayer-time display for a mosque or surau TV, free to use. Two ways to run it:

- **Registered mosque (recommended):** register at `/m/baru` (no account). You get a short TV link, `https://waktusolat.me/m/<id>`, and a private edit link for a phone page (`/m/<id>/edit`). There you set the iqamah minutes, pick the tema (each card shows both the landscape TV and the tall panel), and keep the mosque's programmes (kuliah, classes) with the ustaz's photo. The TV shows the mosque's name, uses its settings, and rotates the next 7 days' programmes with the ayat and hadith. Edits reach the TV within a minute without touching it, and it keeps working offline. A programme leaves the screen 2 hours after it starts.
- **Zone only:** open `https://waktusolat.me/tv/<zone>` (zone codes below, e.g. `wly01`), with the settings in the URL:

```
/tv/wly01?nama=Masjid%20Al-Ikhlas&iqamah=10,10,10,5,10&jumaat=30&solat=10&tema=takwim
```

| Parameter | Meaning | Default |
| --- | --- | --- |
| `nama` | Mosque name, shown in the header | none |
| `iqamah` | Minutes from azan to iqamah, five numbers in the order Subuh, Zohor, Asar, Maghrib, Isyak | `10,10,10,10,10` |
| `jumaat` | Minutes from the Zohor azan to iqamah on Fridays | `30` |
| `solat` | Minutes the "solat in progress" screen stays up after iqamah | `10` |
| `tema` | The board: `langit` (the screen takes the colour of the sky over the zone, arc and all), `takwim`, `malam`, `jalur`, `dail`, `kaca`, `program`, `sorotan`, `senyap` or `papan` ([what each looks like](#-tema-the-sites-look)) | `langit` |

What it does: a large countdown to the next azan, then to iqamah, a dim screen during solat, all seven times with the next one lit, and a day track with the sun. Verses and hadith rotate along the bottom. It runs on the server-corrected time (a wrong TV clock or timezone does not matter), keeps the screen awake where the browser allows, shifts a few pixels over time against burn-in, and reloads itself once a day at 03:00 (only when the server answers). After one online load it also boots with the network off: prayer times are cached in the browser and a small service worker (`/tv-sw.js`, scope `/tv/` only) keeps the app files. Both orientations: a landscape TV gets the screen with the day track, a tall panel gets a portrait layout with the countdown, the seven times and the banner stacked.

Screenshots of every state in every theme: `node scripts/tv-shots.mjs` (needs `bun dev` running and `playwright-core`; `TEMA=takwim` or `TEMA=papan` for one tema, `MOSQUE=<id>` for a registered mosque's screen). Colour contrast of the site's skies and the TV themes: `node scripts/contrast.mjs`.

# 🔗 API Endpoints

Base URL: `/api/v1`. GraphQL is at `/graphql` (playground enabled outside production).

## 📖 Quran Endpoints

GET /quran : lists all surah in Al Quran\
GET /quran/en/(surah number) : displays surah in english language\
GET /quran/my/(surah number) : displays surah in malay language\
GET /quran/en/(surah number)/(ayat number) : displays ayat in surah in english language\
GET /quran/my/(surah number)/(ayat number) : displays ayat in surah in malay language\
GET /quran/random : displays random ayat in english and malay language (not cached). Optional `?max=180`: only ayat whose Malay translation fits in that many characters

## 📚 Hadith Endpoints

GET /hadis : lists available hadith books\
GET /hadis/(book) : displays a random hadith from the book, with its reference (`kitab`, `id`) (not cached). Optional `?max=180`: only hadith that fit in that many characters

## ⏰ Prayer Times Endpoints

GET /waktusolat/today/(zone) : displays prayer time for today (and tomorrow) for the zone\
GET /waktusolat/week/(zone) : displays prayer time for the next 7 days for the zone\
GET /waktusolat/month/(zone) : displays prayer time for the month for the zone\
GET /waktusolat/year/(zone) : displays prayer time for the year for the zone

Unknown zone or period → `400`. A zone with no data yet (e.g. right after a fresh deploy, before the background fetch finishes) → `404`.

## 🕌 Mosque Endpoints

A mosque's TV settings, saved under a random id (no accounts; see `SPEC-mosque-registry.md`).

POST /mosques : register a mosque. Body `{ "name", "zone", "iqamah"?, "jumaat"?, "solat"?, "tema"? }` (iqamah: all five prayers, 0-60 min each; jumaat 0-90; solat 1-60; tema `langit` (default), `takwim`, `malam`, `jalur`, `dail`, `kaca`, `program`, `sorotan`, `senyap` or `papan`). Returns the settings, the TV path `/m/(id)`, and an edit token **shown only once**. Limited to 5 per IP per hour and 500 per day in total\
GET /mosques/(id) : public settings (never the token). Sends an `ETag`; `If-None-Match` gets a `304`\
PATCH /mosques/(id) : change any of the fields above. Needs `Authorization: Bearer (token)`\
POST /mosques/(id)/token : replace a leaked token; the old one stops working. Needs the current token\
DELETE /mosques/(id) : remove a mosque, with its token or `x-api-key: (ADMIN_API_KEY)`

Invalid input → `400 { message, field }`. Wrong or missing token → `401`. Unknown id → `404`. Only the token's sha256 is stored, and nothing about who registered.

**Programmes** (kuliah, classes; see `SPEC-programmes.md`). Writes need the mosque's token:

GET /mosques/(id)/programmes : all of the mosque's programmes\
GET /mosques/(id)/programmes/upcoming : occurrences in the next 7 days (Malaysia dates), for the TV. `ETag` changes with any edit and when the day turns\
POST /mosques/(id)/programmes : add one: `{ "title", "speaker"?, "note"?, "repeat": "once", "date": "YYYY-MM-DD", "at" }` or `{ …, "repeat": "weekly", "weekday": 0-6, "from"?, "until"?, "skip"?: [dates], "at" }`, where `at` is `{ "time": "21:00" }` or `{ "after": "maghrib" }`. At most 50 per mosque\
PATCH /mosques/(id)/programmes/(pid) : change any of those fields\
DELETE /mosques/(id)/programmes/(pid) : remove it\
PUT /mosques/(id)/programmes/(pid)/photo : the speaker's photo, as JPEG bytes (`content-type: image/jpeg`), at most 200 KB and 64-1200 px a side. EXIF (including GPS location) and other metadata are stripped. 30 uploads per IP per hour\
DELETE /mosques/(id)/programmes/(pid)/photo : remove the photo\
GET /mosques/(id)/programmes/(pid)/photo : the photo (its URL is in the programme's `photo` field)

## 🛠️ Other Endpoints

GET /visitors/stats : anonymized visit counts (refreshed at most once a minute)\
GET /cache : response-cache statistics\
GET /healthcheck : liveness probe (`{"ok":true}`)\
GET /time : server time as `{"now": <epoch ms>, "tz": "Asia/Kuala_Lumpur"}` (not cached; the TV display uses it to correct a wrong device clock)

## 🔐 Admin Endpoints

Require the header `x-api-key: <ADMIN_API_KEY>`; otherwise `401`.

GET /visitors?limit=500&offset=0 : raw visitor log, newest first (`limit` max 5000)\
POST /cache/invalidate : clear the response cache

```bash
curl -H "x-api-key: $ADMIN_API_KEY" "https://waktusolat.me/api/v1/visitors?limit=50"
curl -X POST -H "x-api-key: $ADMIN_API_KEY" https://waktusolat.me/api/v1/cache/invalidate
```

## 🚦 Limits

- **Rate limit:** 100 requests per minute per client IP → `429`.
- **Request body:** 1 MiB max → `413`.
- **Chat (socket.io):**
  - messages up to 1000 characters;
  - per connection, a burst of 5 messages, then 1 per second;
  - typing notices at most once per second;
  - names up to 30 characters.

# 📍 Zone Codes

1. Kedah\
   KDH01 = KOTA SETAR, POKOK SENA DAN KUBANG PASU\
   KDH02 = KUALA MUDA, PENDANG DAN YAN\
   KDH03 = PADANG TERAP DAN SIK\
   KDH04 = BALING\
   KDH05 = KULIM DAN BANDAR BAHARU\
   KDH06 = LANGKAWI\
   KDH07 = GUNUNG JERAI

2. Melaka\
   MLK01 = SELURUH NEGERI MELAKA

3. Negeri Sembilan\
   NGS01 = JEMPOL DAN TAMPIN\
   NGS02 = JELEBU, KUALA PILAH DAN REMBAU\
   NGS03 = PORT DICKSON DAN SEREMBAN

4. Pahang\
   PHG01 = PULAU TIOMAN\
   PHG02 = KUANTAN, PEKAN DAN MUADZAM SHAH\
   PHG03 = MARAN, CHENOR, TEMERLOH, BERA, JENGKA DAN JERANTUT\
   PHG04 = BENTONG, RAUB DAN LIPIS\
   PHG05 = BUKIT TINGGI, GENTING SEMPAH, DAN JANDA BAIK\
   PHG06 = CAMERON HIGHLANDS, BUKIT FRASER DAN GENTING HIGHLANDS\
   PHG07 = ROMPIN (MUKIM ROMPIN, MUKIM ENDAU DAN MUKIM PONTIAN)

5. Perak\
   PRK01 = TAPAH, SLIM RIVER DAN TANJUNG MALIM\
   PRK02 = IPOH, BATU GAJAH, KAMPAR, SG. SIPUT DAN KUALA KANGSAR\
   PRK03 = PENGKALAN HULU, GERIK DAN LENGGONG\
   PRK04 = TEMENGOR DAN BELUM\
   PRK05 = TELUK INTAN, BAGAN DATUK, KG. GAJAH, SERI ISKANDAR, BERUAS, PARIT, LUMUT, SITIAWAN DAN PULAU PANGKOR\
   PRK06 = SELAMA, TAIPING, BAGAN SERAI DAN PARIT BUNTAR\
   PRK07 = BUKIT LARUT

6. Perlis\
   PLS01 = SELURUH NEGERI PERLIS

7. Pulau Pinang\
   PNG01 = SELURUH NEGERI PULAU PINANG

8. Selangor\
   SGR01 = HULU SELANGOR\
   SGR02 = GOMBAK\
   SGR03 = PETALING\
   SGR04 = HULU LANGAT\
   SGR05 = SEPANG\
   SGR06 = SABAK BERNAM\
   SGR07 = KUALA SELANGOR\
   SGR08 = KLANG\
   SGR09 = KUALA LANGAT

9. Terengganu\
   TRG01 = KUALA TERENGGANU, MARANG DAN KUALA NERUS\
   TRG02 = BESUT DAN SETIU\
   TRG03 = HULU TERENGGANU\
   TRG04 = DUNGUN DAN KEMAMAN

10. Johor\
    JHR01 = PULAU AUR DAN PULAU PEMANGGIL\
    JHR02 = JOHOR BAHRU, KOTA TINGGI, MERSING DAN KULAI\
    JHR03 = KLUANG DAN PONTIAN\
    JHR04 = BATU PAHAT, MUAR, SEGAMAT, GEMAS JOHOR DAN TANGKAK

11. Kelantan\
    KTN01 = BACHOK, KOTA BHARU, MACHANG, PASIR MAS, PASIR PUTEH, TANAH MERAH, TUMPAT, KUALA KRAI DAN MUKIM CHIKU\
    KTN02 = GUA MUSANG (DAERAH GALAS DAN BERTAM), JELI DAN JAJAHAN KECIL LOJING

12. Sabah\
    SBH01 = BAHAGIAN SANDAKAN (TIMUR), TOMANGGONG, SUKAU, BANDAR SANDAKAN, SAMAWANG, KOTA KINABATANGAN DAN BUKIT GARAM\
    SBH02 = BAHAGIAN SANDAKAN (BARAT), TERUSAN, BELURAN, KUAMUT, JAMBONGAN, PAITAN, TELUPID, TONGOD DAN PINANGAH\
    SBH03 = BAHAGIAN TAWAU (TIMUR), TAMBISAN, SAHABAT, TUNGKU, SEMPORNA, SILABUKAN, KUNAK DAN LAHAD DATU\
    SBH04 = BAHAGIAN TAWAU (BARAT), BALUNG, BANDAR TAWAU, PULAU SEBATIK, MEROTAI DAN KALABAKAN\
    SBH05 = BAHAGIAN KUDAT, PULAU BANGGI, PITAS, KOTA MARUDU, MATUNGGONG DAN KUDAT\
    SBH06 = GUNUNG KINABALU\
    SBH07 = BAHAGIAN PANTAI BARAT, RANAU, KOTA BELUD, TUARAN, TAMPARULI, KOTA KINABALU, PUTATAN, PENAMPANG DAN PAPAR\
    SBH08 = BAHAGIAN PEDALAMAN (ATAS), PENSIANGAN, NABAWAN, SOOK, SEPULUT, TAMBUNAN DAN KENINGAU\
    SBH09 = BAHAGIAN PEDALAMAN (BAWAH), TENOM, LONG PA SIA, MEMBAKUT, BEAUFORT, KUALA PENYU, WESTON, MENUMBOK DAN SIPITANG

13. Sarawak\
    SWK01 = BARIO DAN BA'KELALAN\
    SWK02 = MERAPOK\
    SWK03 = LAWAS, SUNDAR, TRUSAN, LIMBANG DAN NANGA MENDAMIT\
    SWK04 = SUNGAI ASAP, LONG MURUM, LONG BUSANG DAN BELAGA\
    SWK05 = MIRI, BEKENU, SIBUTI, MARUDI, MULU, SUBIS, BELURU, TINJAR, TELANG USAN, LONG LAMA, LONG BEDIAN, NIAH DAN SUAI\
    SWK06 = SEBAUH, PANDAN, BINTULU DAN TATAU\
    SWK07 = BUKIT MABONG, NANGA MERIT, KAPIT DAN SONG\
    SWK08 = BALINGIAN, MUKAH, OYA, DALAT, IGAN, SELANGAU, KANOWIT DAN SIBU\
    SWK09 = MATU, DARO, JULAU, BINTANGOR, PAKAN, MERADONG, SARIKEI, TANJUNG MANIS, BELAWAI DAN RAJANG\
    SWK10 = KABONG, ROBAN, SARATOK, NANGA BUDU, PUSA, DEBAK, SPAOH, BETONG, LUBOK ANTU, ENGKILILI, SRI AMAN, LINGGA DAN PANTU\
    SWK11 = MALUDAM, SEBUYAU, SIMUNJAN, GEDONG, TEBEDU, BALAI RINGIN, SERIAN, SADONG JAYA, ASAJAYA DAN SAMARAHAN\
    SWK12 = SIBURAN, PADAWAN, BAU, KUCHING, LUNDU DAN SEMATAN

14. Wilayah Persekutuan\
    WLY01 = KUALA LUMPUR DAN PUTRAJAYA\
    WLY02 = LABUAN

# 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

# 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.