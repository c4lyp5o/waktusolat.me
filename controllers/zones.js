// zones.js — JAKIM e-Solat zone registry: code -> negeri + display name.
// Kept free of data imports so scripts (data/getter.js) can use it cheaply.
// The names are JAKIM's list as of January 2027: 69 zones. It had reused old
// codes for other places by then (SWK08 was Kuching, now Sibu), so check the
// names as well as the codes whenever JAKIM changes its list. A code whose
// area changes also goes into REUSED_CODES in client/src/lib/zoneMemory.js.

export const ZONES = {
	kdh01: { negeri: "Kedah", name: "KOTA SETAR, POKOK SENA DAN KUBANG PASU" },
	kdh02: { negeri: "Kedah", name: "KUALA MUDA, PENDANG DAN YAN" },
	kdh03: { negeri: "Kedah", name: "PADANG TERAP DAN SIK" },
	kdh04: { negeri: "Kedah", name: "BALING" },
	kdh05: { negeri: "Kedah", name: "KULIM DAN BANDAR BAHARU" },
	kdh06: { negeri: "Kedah", name: "LANGKAWI" },
	kdh07: { negeri: "Kedah", name: "GUNUNG JERAI" },
	mlk01: { negeri: "Melaka", name: "SELURUH NEGERI MELAKA" },
	ngs01: { negeri: "Negeri Sembilan", name: "JEMPOL DAN TAMPIN" },
	ngs02: { negeri: "Negeri Sembilan", name: "JELEBU, KUALA PILAH DAN REMBAU" },
	ngs03: { negeri: "Negeri Sembilan", name: "PORT DICKSON DAN SEREMBAN" },
	phg01: { negeri: "Pahang", name: "PULAU TIOMAN" },
	phg02: { negeri: "Pahang", name: "KUANTAN, PEKAN DAN MUADZAM SHAH" },
	phg03: { negeri: "Pahang", name: "MARAN, CHENOR, TEMERLOH, BERA, JENGKA DAN JERANTUT" },
	phg04: { negeri: "Pahang", name: "BENTONG, RAUB DAN LIPIS" },
	phg05: { negeri: "Pahang", name: "BUKIT TINGGI, GENTING SEMPAH, DAN JANDA BAIK" },
	phg06: { negeri: "Pahang", name: "CAMERON HIGHLANDS, BUKIT FRASER DAN GENTING HIGHLANDS" },
	phg07: { negeri: "Pahang", name: "ROMPIN (MUKIM ROMPIN, MUKIM ENDAU DAN MUKIM PONTIAN)" },
	prk01: { negeri: "Perak", name: "TAPAH, SLIM RIVER DAN TANJUNG MALIM" },
	prk02: { negeri: "Perak", name: "IPOH, BATU GAJAH, KAMPAR, SG. SIPUT DAN KUALA KANGSAR" },
	prk03: { negeri: "Perak", name: "PENGKALAN HULU, GERIK DAN LENGGONG" },
	prk04: { negeri: "Perak", name: "TEMENGOR DAN BELUM" },
	prk05: {
		negeri: "Perak",
		name: "TELUK INTAN, BAGAN DATUK, KG. GAJAH, SERI ISKANDAR, BERUAS, PARIT, LUMUT, SITIAWAN DAN PULAU PANGKOR",
	},
	prk06: { negeri: "Perak", name: "SELAMA, TAIPING, BAGAN SERAI DAN PARIT BUNTAR" },
	prk07: { negeri: "Perak", name: "BUKIT LARUT" },
	pls01: { negeri: "Perlis", name: "SELURUH NEGERI PERLIS" },
	png01: { negeri: "Pulau Pinang", name: "SELURUH NEGERI PULAU PINANG" },
	sgr01: { negeri: "Selangor", name: "HULU SELANGOR" },
	sgr02: { negeri: "Selangor", name: "GOMBAK" },
	sgr03: { negeri: "Selangor", name: "PETALING" },
	sgr04: { negeri: "Selangor", name: "HULU LANGAT" },
	sgr05: { negeri: "Selangor", name: "SEPANG" },
	sgr06: { negeri: "Selangor", name: "SABAK BERNAM" },
	sgr07: { negeri: "Selangor", name: "KUALA SELANGOR" },
	sgr08: { negeri: "Selangor", name: "KLANG" },
	sgr09: { negeri: "Selangor", name: "KUALA LANGAT" },
	trg01: { negeri: "Terengganu", name: "KUALA TERENGGANU, MARANG DAN KUALA NERUS" },
	trg02: { negeri: "Terengganu", name: "BESUT DAN SETIU" },
	trg03: { negeri: "Terengganu", name: "HULU TERENGGANU" },
	trg04: { negeri: "Terengganu", name: "DUNGUN DAN KEMAMAN" },
	jhr01: { negeri: "Johor", name: "PULAU AUR DAN PULAU PEMANGGIL" },
	jhr02: { negeri: "Johor", name: "JOHOR BAHRU, KOTA TINGGI, MERSING DAN KULAI" },
	jhr03: { negeri: "Johor", name: "KLUANG DAN PONTIAN" },
	jhr04: { negeri: "Johor", name: "BATU PAHAT, MUAR, SEGAMAT, GEMAS JOHOR DAN TANGKAK" },
	ktn01: {
		negeri: "Kelantan",
		name: "BACHOK, KOTA BHARU, MACHANG, PASIR MAS, PASIR PUTEH, TANAH MERAH, TUMPAT, KUALA KRAI DAN MUKIM CHIKU",
	},
	ktn02: {
		negeri: "Kelantan",
		name: "GUA MUSANG (DAERAH GALAS DAN BERTAM), JELI DAN JAJAHAN KECIL LOJING",
	},
	sbh01: {
		negeri: "Sabah",
		name: "BAHAGIAN SANDAKAN (TIMUR), TOMANGGONG, SUKAU, BANDAR SANDAKAN, SAMAWANG, KOTA KINABATANGAN DAN BUKIT GARAM",
	},
	sbh02: {
		negeri: "Sabah",
		name: "BAHAGIAN SANDAKAN (BARAT), TERUSAN, BELURAN, KUAMUT, JAMBONGAN, PAITAN, TELUPID, TONGOD DAN PINANGAH",
	},
	sbh03: {
		negeri: "Sabah",
		name: "BAHAGIAN TAWAU (TIMUR), TAMBISAN, SAHABAT, TUNGKU, SEMPORNA, SILABUKAN, KUNAK DAN LAHAD DATU",
	},
	sbh04: {
		negeri: "Sabah",
		name: "BAHAGIAN TAWAU (BARAT), BALUNG, BANDAR TAWAU, PULAU SEBATIK, MEROTAI DAN KALABAKAN",
	},
	sbh05: {
		negeri: "Sabah",
		name: "BAHAGIAN KUDAT, PULAU BANGGI, PITAS, KOTA MARUDU, MATUNGGONG DAN KUDAT",
	},
	sbh06: { negeri: "Sabah", name: "GUNUNG KINABALU" },
	sbh07: {
		negeri: "Sabah",
		name: "BAHAGIAN PANTAI BARAT, RANAU, KOTA BELUD, TUARAN, TAMPARULI, KOTA KINABALU, PUTATAN, PENAMPANG DAN PAPAR",
	},
	sbh08: {
		negeri: "Sabah",
		name: "BAHAGIAN PEDALAMAN (ATAS), PENSIANGAN, NABAWAN, SOOK, SEPULUT, TAMBUNAN DAN KENINGAU",
	},
	sbh09: {
		negeri: "Sabah",
		name: "BAHAGIAN PEDALAMAN (BAWAH), TENOM, LONG PA SIA, MEMBAKUT, BEAUFORT, KUALA PENYU, WESTON, MENUMBOK DAN SIPITANG",
	},
	swk01: { negeri: "Sarawak", name: "BARIO DAN BA'KELALAN" },
	swk02: { negeri: "Sarawak", name: "MERAPOK" },
	swk03: { negeri: "Sarawak", name: "LAWAS, SUNDAR, TRUSAN, LIMBANG DAN NANGA MENDAMIT" },
	swk04: { negeri: "Sarawak", name: "SUNGAI ASAP, LONG MURUM, LONG BUSANG DAN BELAGA" },
	swk05: {
		negeri: "Sarawak",
		name: "MIRI, BEKENU, SIBUTI, MARUDI, MULU, SUBIS, BELURU, TINJAR, TELANG USAN, LONG LAMA, LONG BEDIAN, NIAH DAN SUAI",
	},
	swk06: { negeri: "Sarawak", name: "SEBAUH, PANDAN, BINTULU DAN TATAU" },
	swk07: { negeri: "Sarawak", name: "BUKIT MABONG, NANGA MERIT, KAPIT DAN SONG" },
	swk08: {
		negeri: "Sarawak",
		name: "BALINGIAN, MUKAH, OYA, DALAT, IGAN, SELANGAU, KANOWIT DAN SIBU",
	},
	swk09: {
		negeri: "Sarawak",
		name: "MATU, DARO, JULAU, BINTANGOR, PAKAN, MERADONG, SARIKEI, TANJUNG MANIS, BELAWAI DAN RAJANG",
	},
	swk10: {
		negeri: "Sarawak",
		name: "KABONG, ROBAN, SARATOK, NANGA BUDU, PUSA, DEBAK, SPAOH, BETONG, LUBOK ANTU, ENGKILILI, SRI AMAN, LINGGA DAN PANTU",
	},
	swk11: {
		negeri: "Sarawak",
		name: "MALUDAM, SEBUYAU, SIMUNJAN, GEDONG, TEBEDU, BALAI RINGIN, SERIAN, SADONG JAYA, ASAJAYA DAN SAMARAHAN",
	},
	swk12: { negeri: "Sarawak", name: "SIBURAN, PADAWAN, BAU, KUCHING, LUNDU DAN SEMATAN" },
	wly01: { negeri: "Wilayah Persekutuan Kuala Lumpur", name: "KUALA LUMPUR DAN PUTRAJAYA" },
	wly02: { negeri: "Wilayah Persekutuan Labuan", name: "LABUAN" },
};

export const ZONE_IDS = Object.keys(ZONES);
