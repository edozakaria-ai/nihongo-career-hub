// K3 / Safety (安全) — Nihongo Career Hub
// Format instruksi: {漢字|ふりがな} -> furigana

export type RambuType = "禁止" | "注意" | "指示" | "安全";

export interface Rambu { id: string; word: string; reading: string; meaning: string; en: string; type: RambuType; desc: string }
export interface Instruksi { id: string; jp: string; meaning: string; situation: string }
export interface Budaya { id: string; term: string; reading: string; title: string; text: string }
export interface KuisK3 { id: string; q: string; options: string[]; answer: number; explain: string }

export const RAMBU_TYPE: Record<RambuType, { label: string; desc: string }> = {
  "禁止": { label: "Larangan", desc: "Merah — tidak boleh dilakukan" },
  "注意": { label: "Peringatan", desc: "Kuning — hati-hati bahaya" },
  "指示": { label: "Kewajiban", desc: "Biru — wajib dilakukan" },
  "安全": { label: "Kondisi Aman", desc: "Hijau — evakuasi & P3K" },
};

export const RAMBU: Rambu[] = [
  {
    "id": "r01",
    "word": "立入禁止",
    "reading": "たちいりきんし",
    "meaning": "Dilarang masuk",
    "en": "No Entry",
    "type": "禁止",
    "desc": "Area berbahaya, hanya orang berwenang."
  },
  {
    "id": "r02",
    "word": "火気厳禁",
    "reading": "かきげんきん",
    "meaning": "Dilarang ada api",
    "en": "No Open Flame",
    "type": "禁止",
    "desc": "Dekat solvent/tinta/bahan mudah terbakar."
  },
  {
    "id": "r03",
    "word": "禁煙",
    "reading": "きんえん",
    "meaning": "Dilarang merokok",
    "en": "No Smoking",
    "type": "禁止",
    "desc": "Merokok hanya di area 喫煙所."
  },
  {
    "id": "r04",
    "word": "手を触れるな",
    "reading": "てをふれるな",
    "meaning": "Jangan disentuh",
    "en": "Do Not Touch",
    "type": "禁止",
    "desc": "Bagian mesin berputar/panas/listrik."
  },
  {
    "id": "r05",
    "word": "運転禁止",
    "reading": "うんてんきんし",
    "meaning": "Dilarang mengoperasikan",
    "en": "Do Not Operate",
    "type": "禁止",
    "desc": "Mesin sedang diperbaiki (lock-out)."
  },
  {
    "id": "r06",
    "word": "スイッチ入れるな",
    "reading": "すいっちいれるな",
    "meaning": "Jangan nyalakan switch",
    "en": "Do Not Switch On",
    "type": "禁止",
    "desc": "Tag LOTO saat maintenance."
  },
  {
    "id": "r07",
    "word": "携帯電話使用禁止",
    "reading": "けいたいでんわしようきんし",
    "meaning": "Dilarang pakai HP",
    "en": "No Mobile Phone",
    "type": "禁止",
    "desc": "Area produksi / dekat forklift."
  },
  {
    "id": "r08",
    "word": "飲食禁止",
    "reading": "いんしょくきんし",
    "meaning": "Dilarang makan & minum",
    "en": "No Eating or Drinking",
    "type": "禁止",
    "desc": "Area produksi & bahan kimia."
  },
  {
    "id": "r09",
    "word": "足元注意",
    "reading": "あしもとちゅうい",
    "meaning": "Awas langkah kaki",
    "en": "Watch Your Step",
    "type": "注意",
    "desc": "Lantai licin, tangga, kabel."
  },
  {
    "id": "r10",
    "word": "頭上注意",
    "reading": "ずじょうちゅうい",
    "meaning": "Awas kepala",
    "en": "Watch Your Head",
    "type": "注意",
    "desc": "Benda di atas, crane, pipa rendah."
  },
  {
    "id": "r11",
    "word": "高温注意",
    "reading": "こうおんちゅうい",
    "meaning": "Awas suhu tinggi",
    "en": "Hot Surface",
    "type": "注意",
    "desc": "Dryer, heater, roller panas."
  },
  {
    "id": "r12",
    "word": "感電注意",
    "reading": "かんでんちゅうい",
    "meaning": "Awas sengatan listrik",
    "en": "Electric Shock Hazard",
    "type": "注意",
    "desc": "Panel listrik, kabel terbuka."
  },
  {
    "id": "r13",
    "word": "巻き込まれ注意",
    "reading": "まきこまれちゅうい",
    "meaning": "Awas tergulung",
    "en": "Entanglement Hazard",
    "type": "注意",
    "desc": "Roller, belt, gear berputar."
  },
  {
    "id": "r14",
    "word": "挟まれ注意",
    "reading": "はさまれちゅうい",
    "meaning": "Awas terjepit",
    "en": "Pinch Point",
    "type": "注意",
    "desc": "Celah antar roller, pintu mesin."
  },
  {
    "id": "r15",
    "word": "フォークリフト注意",
    "reading": "ふぉーくりふとちゅうい",
    "meaning": "Awas forklift",
    "en": "Forklift Traffic",
    "type": "注意",
    "desc": "Jalur lalu lintas forklift."
  },
  {
    "id": "r16",
    "word": "滑りやすい",
    "reading": "すべりやすい",
    "meaning": "Lantai licin",
    "en": "Slippery Floor",
    "type": "注意",
    "desc": "Bekas oli, air, tinta."
  },
  {
    "id": "r17",
    "word": "有機溶剤",
    "reading": "ゆうきようざい",
    "meaning": "Pelarut organik",
    "en": "Organic Solvent",
    "type": "注意",
    "desc": "Gunakan masker & ventilasi."
  },
  {
    "id": "r18",
    "word": "保護メガネ着用",
    "reading": "ほごめがねちゃくよう",
    "meaning": "Wajib kacamata pelindung",
    "en": "Wear Safety Glasses",
    "type": "指示",
    "desc": "Area serpihan & bahan kimia."
  },
  {
    "id": "r19",
    "word": "ヘルメット着用",
    "reading": "へるめっとちゃくよう",
    "meaning": "Wajib helm",
    "en": "Wear Helmet",
    "type": "指示",
    "desc": "Gudang, area crane, proyek."
  },
  {
    "id": "r20",
    "word": "安全靴着用",
    "reading": "あんぜんぐつちゃくよう",
    "meaning": "Wajib sepatu safety",
    "en": "Wear Safety Shoes",
    "type": "指示",
    "desc": "Seluruh area pabrik."
  },
  {
    "id": "r21",
    "word": "耳栓着用",
    "reading": "みみせんちゃくよう",
    "meaning": "Wajib pelindung telinga",
    "en": "Wear Ear Protection",
    "type": "指示",
    "desc": "Area bising (mesin cetak, kompresor)."
  },
  {
    "id": "r22",
    "word": "マスク着用",
    "reading": "ますくちゃくよう",
    "meaning": "Wajib masker",
    "en": "Wear Mask",
    "type": "指示",
    "desc": "Area solvent, debu."
  },
  {
    "id": "r23",
    "word": "手袋着用",
    "reading": "てぶくろちゃくよう",
    "meaning": "Wajib sarung tangan",
    "en": "Wear Gloves",
    "type": "指示",
    "desc": "Pegang bahan kimia/benda tajam. ※Dilarang dekat roller berputar."
  },
  {
    "id": "r24",
    "word": "指差呼称",
    "reading": "ゆびさしこしょう",
    "meaning": "Tunjuk & sebut",
    "en": "Point and Call",
    "type": "指示",
    "desc": "Konfirmasi sebelum bertindak."
  },
  {
    "id": "r25",
    "word": "非常口",
    "reading": "ひじょうぐち",
    "meaning": "Pintu darurat",
    "en": "Emergency Exit",
    "type": "安全",
    "desc": "Jalur keluar saat bencana."
  },
  {
    "id": "r26",
    "word": "避難経路",
    "reading": "ひなんけいろ",
    "meaning": "Jalur evakuasi",
    "en": "Evacuation Route",
    "type": "安全",
    "desc": "Ikuti panah hijau."
  },
  {
    "id": "r27",
    "word": "消火器",
    "reading": "しょうかき",
    "meaning": "APAR",
    "en": "Fire Extinguisher",
    "type": "安全",
    "desc": "Hafalkan lokasinya."
  },
  {
    "id": "r28",
    "word": "救急箱",
    "reading": "きゅうきゅうばこ",
    "meaning": "Kotak P3K",
    "en": "First Aid Kit",
    "type": "安全",
    "desc": "Untuk luka ringan."
  },
  {
    "id": "r29",
    "word": "AED",
    "reading": "えーいーでぃー",
    "meaning": "Defibrilator otomatis",
    "en": "AED",
    "type": "安全",
    "desc": "Untuk henti jantung."
  },
  {
    "id": "r30",
    "word": "集合場所",
    "reading": "しゅうごうばしょ",
    "meaning": "Titik kumpul",
    "en": "Assembly Point",
    "type": "安全",
    "desc": "Kumpul & absen saat evakuasi."
  }
];

export const INSTRUKSI: Instruksi[] = [
  {
    "id": "i01",
    "jp": "{止|と}まれ！",
    "situation": "Darurat",
    "meaning": "Berhenti!"
  },
  {
    "id": "i02",
    "jp": "{危|あぶ}ない！",
    "situation": "Darurat",
    "meaning": "Awas! / Bahaya!"
  },
  {
    "id": "i03",
    "jp": "{逃|に}げろ！",
    "situation": "Darurat",
    "meaning": "Lari! / Selamatkan diri!"
  },
  {
    "id": "i04",
    "jp": "{火事|かじ}だ！",
    "situation": "Darurat",
    "meaning": "Kebakaran!"
  },
  {
    "id": "i05",
    "jp": "{機械|きかい}を{止|と}めて！",
    "situation": "Darurat",
    "meaning": "Matikan mesinnya!"
  },
  {
    "id": "i06",
    "jp": "{非常停止|ひじょうていし}ボタンを{押|お}して！",
    "situation": "Darurat",
    "meaning": "Tekan tombol emergency stop!"
  },
  {
    "id": "i07",
    "jp": "{救急車|きゅうきゅうしゃ}を{呼|よ}んでください。",
    "situation": "Darurat",
    "meaning": "Tolong panggil ambulans."
  },
  {
    "id": "i08",
    "jp": "{大丈夫|だいじょうぶ}ですか。けがはありませんか。",
    "situation": "Darurat",
    "meaning": "Kamu tidak apa-apa? Ada yang cedera?"
  },
  {
    "id": "i09",
    "jp": "{近|ちか}づかないでください。",
    "situation": "Larangan",
    "meaning": "Jangan mendekat."
  },
  {
    "id": "i10",
    "jp": "{運転中|うんてんちゅう}は{手|て}を{入|い}れないでください。",
    "situation": "Larangan",
    "meaning": "Jangan masukkan tangan saat mesin berjalan."
  },
  {
    "id": "i11",
    "jp": "{走|はし}らないでください。",
    "situation": "Larangan",
    "meaning": "Jangan berlari."
  },
  {
    "id": "i12",
    "jp": "ポケットに{手|て}を{入|い}れて{歩|ある}かないでください。",
    "situation": "Larangan",
    "meaning": "Jangan berjalan dengan tangan di saku."
  },
  {
    "id": "i13",
    "jp": "{保護具|ほごぐ}をつけてから{作業|さぎょう}してください。",
    "situation": "Perintah",
    "meaning": "Pakai APD dulu sebelum bekerja."
  },
  {
    "id": "i14",
    "jp": "{電源|でんげん}を{切|き}ってから{点検|てんけん}してください。",
    "situation": "Perintah",
    "meaning": "Matikan power dulu baru periksa."
  },
  {
    "id": "i15",
    "jp": "{作業前|さぎょうまえ}に{指差呼称|ゆびさしこしょう}をしましょう。",
    "situation": "Perintah",
    "meaning": "Lakukan tunjuk-sebut sebelum bekerja."
  },
  {
    "id": "i16",
    "jp": "{通路|つうろ}に{物|もの}を{置|お}かないでください。",
    "situation": "Perintah",
    "meaning": "Jangan menaruh barang di jalur jalan."
  },
  {
    "id": "i17",
    "jp": "{安全確認|あんぜんかくにん}、ヨシ！",
    "situation": "Tunjuk-sebut",
    "meaning": "Konfirmasi aman, OK!"
  },
  {
    "id": "i18",
    "jp": "{電源|でんげん}{オフ|おふ}、ヨシ！",
    "situation": "Tunjuk-sebut",
    "meaning": "Power off, OK!"
  },
  {
    "id": "i19",
    "jp": "{足元|あしもと}、ヨシ！",
    "situation": "Tunjuk-sebut",
    "meaning": "Kaki aman, OK!"
  },
  {
    "id": "i20",
    "jp": "{左右確認|さゆうかくにん}、ヨシ！",
    "situation": "Tunjuk-sebut",
    "meaning": "Kiri-kanan aman, OK!"
  },
  {
    "id": "i21",
    "jp": "{班長|はんちょう}、ヒヤリハットがありました。",
    "situation": "Lapor",
    "meaning": "Leader, ada kejadian near miss."
  },
  {
    "id": "i22",
    "jp": "{三号機|さんごうき}から{異音|いおん}がします。{確認|かくにん}をお{願|ねが}いします。",
    "situation": "Lapor",
    "meaning": "Mesin no.3 berbunyi aneh. Mohon dicek."
  },
  {
    "id": "i23",
    "jp": "{指|ゆび}を{少|すこ}し{切|き}ってしまいました。",
    "situation": "Lapor",
    "meaning": "Jari saya sedikit tergores."
  },
  {
    "id": "i24",
    "jp": "{床|ゆか}に{油|あぶら}がこぼれています。",
    "situation": "Lapor",
    "meaning": "Ada oli tumpah di lantai."
  }
];

export const BUDAYA_K3: Budaya[] = [
  {
    "id": "b01",
    "term": "安全第一",
    "reading": "あんぜんだいいち",
    "title": "Safety First",
    "text": "Keselamatan selalu nomor satu, di atas kualitas dan produksi. Kalau ragu, berhenti dan tanya."
  },
  {
    "id": "b02",
    "term": "ヒヤリハット",
    "reading": "ひやりはっと",
    "title": "Near Miss",
    "text": "Kejadian yang hampir menjadi kecelakaan (ヒヤリ = kaget, ハッと = tersentak). Wajib dilaporkan agar dicegah sebelum terjadi kecelakaan sungguhan."
  },
  {
    "id": "b03",
    "term": "ハインリッヒの法則",
    "reading": "はいんりっひのほうそく",
    "title": "Hukum Heinrich 1:29:300",
    "text": "Di balik 1 kecelakaan berat ada 29 kecelakaan ringan dan 300 near miss. Karena itu near miss sekecil apa pun penting dilaporkan."
  },
  {
    "id": "b04",
    "term": "KY活動 (KYT)",
    "reading": "けーわいかつどう",
    "title": "Prediksi Bahaya",
    "text": "危険(K) 予知(Y). Sebelum kerja, tim membahas: bahaya apa yang mungkin terjadi dan bagaimana mencegahnya."
  },
  {
    "id": "b05",
    "term": "KYT 4ラウンド法",
    "reading": "よんらうんどほう",
    "title": "Metode 4 Ronde KYT",
    "text": "1) Bahaya apa yang ada? 2) Mana yang paling penting? 3) Apa yang akan kita lakukan? 4) Tetapkan target tim, lalu sebut bersama: 〜ヨシ！"
  },
  {
    "id": "b06",
    "term": "指差呼称",
    "reading": "ゆびさしこしょう",
    "title": "Tunjuk dan Sebut",
    "text": "Menunjuk objek dengan jari dan menyebutnya keras-keras (〜ヨシ！). Terbukti menurunkan kesalahan kerja secara signifikan."
  },
  {
    "id": "b07",
    "term": "5S",
    "reading": "ごえす",
    "title": "5S",
    "text": "整理 Seiri (ringkas), 整頓 Seiton (rapi), 清掃 Seisou (resik), 清潔 Seiketsu (rawat), 躾 Shitsuke (rajin/disiplin)."
  },
  {
    "id": "b08",
    "term": "朝礼",
    "reading": "ちょうれい",
    "title": "Apel Pagi",
    "text": "Rapat singkat sebelum kerja: info produksi, safety, KYT. Datang tepat waktu dan dengarkan baik-baik."
  },
  {
    "id": "b09",
    "term": "ほうれんそう",
    "reading": "ほうれんそう",
    "title": "Lapor-Kabar-Konsultasi",
    "text": "報告 (lapor), 連絡 (informasi), 相談 (konsultasi). Masalah safety harus segera dilaporkan, jangan disembunyikan."
  },
  {
    "id": "b10",
    "term": "ロックアウト・タグアウト",
    "reading": "ろっくあうと・たぐあうと",
    "title": "LOTO",
    "text": "Saat maintenance, sumber energi dikunci (lock) dan diberi label (tag) agar mesin tidak dinyalakan orang lain."
  },
  {
    "id": "b11",
    "term": "リスクアセスメント",
    "reading": "りすくあせすめんと",
    "title": "Risk Assessment",
    "text": "Menilai bahaya berdasarkan kemungkinan terjadi × tingkat keparahan, lalu menentukan prioritas penanggulangan."
  },
  {
    "id": "b12",
    "term": "安全パトロール",
    "reading": "あんぜんぱとろーる",
    "title": "Patroli Keselamatan",
    "text": "Pengecekan rutin area kerja oleh atasan/tim safety untuk menemukan kondisi tidak aman."
  }
];

export const KUIS_K3: KuisK3[] = [
  {
    "id": "q01",
    "q": "「火気厳禁」の意味は？",
    "options": [
      "Dilarang merokok",
      "Dilarang ada api",
      "Awas suhu tinggi",
      "Wajib APAR"
    ],
    "answer": 1,
    "explain": "火気 = api, 厳禁 = sangat dilarang."
  },
  {
    "id": "q02",
    "q": "「足元注意」はどこでよく見ますか？",
    "options": [
      "Pintu darurat",
      "Tangga / lantai licin",
      "Panel listrik",
      "Gudang APAR"
    ],
    "answer": 1,
    "explain": "足元 = kaki/langkah."
  },
  {
    "id": "q03",
    "q": "Near miss dalam bahasa Jepang adalah…",
    "options": [
      "ヒヤリハット",
      "指差呼称",
      "朝礼",
      "5S"
    ],
    "answer": 0,
    "explain": "ヒヤリ (kaget) + ハッと (tersentak)."
  },
  {
    "id": "q04",
    "q": "Menurut hukum Heinrich, di balik 1 kecelakaan berat ada berapa near miss?",
    "options": [
      "29",
      "100",
      "300",
      "1000"
    ],
    "answer": 2,
    "explain": "Rasio 1 : 29 : 300."
  },
  {
    "id": "q05",
    "q": "「巻き込まれ注意」に関係が深いのは？",
    "options": [
      "Roller berputar",
      "Lantai basah",
      "Bahan kimia",
      "Kebisingan"
    ],
    "answer": 0,
    "explain": "巻き込まれる = tergulung."
  },
  {
    "id": "q06",
    "q": "Sebelum memeriksa mesin, yang pertama dilakukan adalah…",
    "options": [
      "電源を切る",
      "手袋をはずす",
      "写真を撮る",
      "班長に電話"
    ],
    "answer": 0,
    "explain": "Matikan power (dan LOTO) dulu."
  },
  {
    "id": "q07",
    "q": "「〜ヨシ！」dipakai dalam kegiatan…",
    "options": [
      "5S",
      "朝礼",
      "指差呼称",
      "棚卸"
    ],
    "answer": 2,
    "explain": "Tunjuk-sebut: objek, ヨシ！"
  },
  {
    "id": "q08",
    "q": "Rambu berwarna hijau biasanya berarti…",
    "options": [
      "Larangan",
      "Peringatan",
      "Kewajiban",
      "Kondisi aman / evakuasi"
    ],
    "answer": 3,
    "explain": "Hijau = 安全状態 (aman, evakuasi, P3K)."
  },
  {
    "id": "q09",
    "q": "「保護具」adalah…",
    "options": [
      "Alat ukur",
      "APD",
      "Perkakas",
      "Dokumen"
    ],
    "answer": 1,
    "explain": "保護 = perlindungan, 具 = alat."
  },
  {
    "id": "q10",
    "q": "Apa arti 「逃げろ！」?",
    "options": [
      "Berhenti!",
      "Tolong!",
      "Lari / selamatkan diri!",
      "Awas kepala!"
    ],
    "answer": 2,
    "explain": "逃げる = melarikan diri."
  },
  {
    "id": "q11",
    "q": "KYT ronde ke-1 membahas…",
    "options": [
      "Target tim",
      "Bahaya apa yang ada",
      "Laporan produksi",
      "Pembagian shift"
    ],
    "answer": 1,
    "explain": "Ronde 1: menemukan bahaya."
  },
  {
    "id": "q12",
    "q": "「整頓」dalam 5S berarti…",
    "options": [
      "Ringkas",
      "Rapi (tempat tetap)",
      "Resik",
      "Disiplin"
    ],
    "answer": 1,
    "explain": "Seiton = menata agar mudah diambil."
  },
  {
    "id": "q13",
    "q": "Saat melihat oli tumpah di lantai, kalimat lapor yang tepat:",
    "options": [
      "床に油がこぼれています。",
      "油を買ってください。",
      "床がきれいです。",
      "油は大丈夫です。"
    ],
    "answer": 0,
    "explain": "こぼれる = tumpah."
  },
  {
    "id": "q14",
    "q": "「立入禁止」artinya…",
    "options": [
      "Dilarang masuk",
      "Dilarang berdiri",
      "Pintu masuk",
      "Wajib berdiri"
    ],
    "answer": 0,
    "explain": "立ち入る = masuk ke suatu area."
  },
  {
    "id": "q15",
    "q": "Kenapa sarung tangan dilarang dipakai dekat roller berputar?",
    "options": [
      "Mahal",
      "Bisa tergulung bersama tangan",
      "Licin",
      "Panas"
    ],
    "answer": 1,
    "explain": "Risiko 巻き込まれ."
  }
];
