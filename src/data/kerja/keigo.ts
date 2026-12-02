// Keigo Praktis (敬語) — Nihongo Career Hub
// Format: {漢字|ふりがな} -> furigana

export interface KeigoVerb { id: string; plain: string; meaning: string; teinei: string; sonkei: string; kenjou: string }
export interface KeigoPhrase { id: string; casual: string; polite: string; meaning: string; situation: string }
export interface KeigoTeori { id: string; term: string; reading: string; title: string; text: string; example: string }
export interface KuisKeigo { id: string; q: string; options: string[]; answer: number; explain: string }

export const KEIGO_VERBS: KeigoVerb[] = [
  {
    "id": "v01",
    "plain": "行く",
    "meaning": "pergi",
    "teinei": "行きます",
    "sonkei": "いらっしゃいます",
    "kenjou": "参ります / 伺います"
  },
  {
    "id": "v02",
    "plain": "来る",
    "meaning": "datang",
    "teinei": "来ます",
    "sonkei": "いらっしゃいます / お越しになります",
    "kenjou": "参ります"
  },
  {
    "id": "v03",
    "plain": "いる",
    "meaning": "ada (orang)",
    "teinei": "います",
    "sonkei": "いらっしゃいます",
    "kenjou": "おります"
  },
  {
    "id": "v04",
    "plain": "言う",
    "meaning": "berkata",
    "teinei": "言います",
    "sonkei": "おっしゃいます",
    "kenjou": "申します / 申し上げます"
  },
  {
    "id": "v05",
    "plain": "する",
    "meaning": "melakukan",
    "teinei": "します",
    "sonkei": "なさいます",
    "kenjou": "いたします"
  },
  {
    "id": "v06",
    "plain": "食べる",
    "meaning": "makan",
    "teinei": "食べます",
    "sonkei": "召し上がります",
    "kenjou": "いただきます"
  },
  {
    "id": "v07",
    "plain": "飲む",
    "meaning": "minum",
    "teinei": "飲みます",
    "sonkei": "召し上がります",
    "kenjou": "いただきます"
  },
  {
    "id": "v08",
    "plain": "見る",
    "meaning": "melihat",
    "teinei": "見ます",
    "sonkei": "ご覧になります",
    "kenjou": "拝見します"
  },
  {
    "id": "v09",
    "plain": "聞く",
    "meaning": "mendengar / bertanya",
    "teinei": "聞きます",
    "sonkei": "お聞きになります",
    "kenjou": "伺います / 拝聴します"
  },
  {
    "id": "v10",
    "plain": "知っている",
    "meaning": "tahu",
    "teinei": "知っています",
    "sonkei": "ご存じです",
    "kenjou": "存じております"
  },
  {
    "id": "v11",
    "plain": "思う",
    "meaning": "berpikir",
    "teinei": "思います",
    "sonkei": "お思いになります",
    "kenjou": "存じます"
  },
  {
    "id": "v12",
    "plain": "会う",
    "meaning": "bertemu",
    "teinei": "会います",
    "sonkei": "お会いになります",
    "kenjou": "お目にかかります"
  },
  {
    "id": "v13",
    "plain": "あげる",
    "meaning": "memberi",
    "teinei": "あげます",
    "sonkei": "—",
    "kenjou": "差し上げます"
  },
  {
    "id": "v14",
    "plain": "もらう",
    "meaning": "menerima",
    "teinei": "もらいます",
    "sonkei": "—",
    "kenjou": "いただきます"
  },
  {
    "id": "v15",
    "plain": "くれる",
    "meaning": "diberi (oleh orang lain)",
    "teinei": "くれます",
    "sonkei": "くださいます",
    "kenjou": "—"
  },
  {
    "id": "v16",
    "plain": "寝る",
    "meaning": "tidur",
    "teinei": "寝ます",
    "sonkei": "お休みになります",
    "kenjou": "—"
  },
  {
    "id": "v17",
    "plain": "着る",
    "meaning": "memakai (baju)",
    "teinei": "着ます",
    "sonkei": "お召しになります",
    "kenjou": "—"
  },
  {
    "id": "v18",
    "plain": "見せる",
    "meaning": "menunjukkan",
    "teinei": "見せます",
    "sonkei": "—",
    "kenjou": "お目にかけます / ご覧に入れます"
  },
  {
    "id": "v19",
    "plain": "分かる",
    "meaning": "mengerti",
    "teinei": "分かります",
    "sonkei": "お分かりになります",
    "kenjou": "承知しました / かしこまりました"
  },
  {
    "id": "v20",
    "plain": "ある",
    "meaning": "ada (benda)",
    "teinei": "あります",
    "sonkei": "—",
    "kenjou": "ございます"
  },
  {
    "id": "v21",
    "plain": "だ / である",
    "meaning": "adalah",
    "teinei": "です",
    "sonkei": "でいらっしゃいます",
    "kenjou": "でございます"
  },
  {
    "id": "v22",
    "plain": "待つ",
    "meaning": "menunggu",
    "teinei": "待ちます",
    "sonkei": "お待ちになります",
    "kenjou": "お待ちします"
  },
  {
    "id": "v23",
    "plain": "読む",
    "meaning": "membaca",
    "teinei": "読みます",
    "sonkei": "お読みになります",
    "kenjou": "拝読します"
  },
  {
    "id": "v24",
    "plain": "帰る",
    "meaning": "pulang",
    "teinei": "帰ります",
    "sonkei": "お帰りになります",
    "kenjou": "失礼します"
  },
  {
    "id": "v25",
    "plain": "座る",
    "meaning": "duduk",
    "teinei": "座ります",
    "sonkei": "お掛けになります",
    "kenjou": "—"
  },
  {
    "id": "v26",
    "plain": "借りる",
    "meaning": "meminjam",
    "teinei": "借ります",
    "sonkei": "お借りになります",
    "kenjou": "拝借します"
  },
  {
    "id": "v27",
    "plain": "確認する",
    "meaning": "mengecek",
    "teinei": "確認します",
    "sonkei": "ご確認になります",
    "kenjou": "確認いたします"
  },
  {
    "id": "v28",
    "plain": "説明する",
    "meaning": "menjelaskan",
    "teinei": "説明します",
    "sonkei": "ご説明になります",
    "kenjou": "ご説明いたします"
  },
  {
    "id": "v29",
    "plain": "連絡する",
    "meaning": "menghubungi",
    "teinei": "連絡します",
    "sonkei": "ご連絡になります",
    "kenjou": "ご連絡いたします"
  },
  {
    "id": "v30",
    "plain": "送る",
    "meaning": "mengirim",
    "teinei": "送ります",
    "sonkei": "お送りになります",
    "kenjou": "お送りします"
  }
];

export const KEIGO_PHRASES: KeigoPhrase[] = [
  {
    "id": "p01",
    "casual": "ちょっと待って",
    "polite": "{少々|しょうしょう}お{待|ま}ちください。",
    "meaning": "Mohon tunggu sebentar.",
    "situation": "Telepon"
  },
  {
    "id": "p02",
    "casual": "わかった",
    "polite": "{承知|しょうち}いたしました。",
    "meaning": "Baik, saya mengerti.",
    "situation": "Menerima perintah"
  },
  {
    "id": "p03",
    "casual": "わかった（客に）",
    "polite": "かしこまりました。",
    "meaning": "Baik, siap. (ke tamu/klien)",
    "situation": "Menerima perintah"
  },
  {
    "id": "p04",
    "casual": "ごめん",
    "polite": "{申|もう}し{訳|わけ}ございません。",
    "meaning": "Mohon maaf sekali.",
    "situation": "Minta maaf"
  },
  {
    "id": "p05",
    "casual": "もう一回言って",
    "polite": "もう{一度|いちど}おっしゃっていただけますか。",
    "meaning": "Bisa diulangi sekali lagi?",
    "situation": "Bertanya"
  },
  {
    "id": "p06",
    "casual": "聞いてもいい？",
    "polite": "お{伺|うかが}いしてもよろしいでしょうか。",
    "meaning": "Bolehkah saya bertanya?",
    "situation": "Bertanya"
  },
  {
    "id": "p07",
    "casual": "見てくれる？",
    "polite": "ご{確認|かくにん}いただけますでしょうか。",
    "meaning": "Mohon dicek.",
    "situation": "Meminta"
  },
  {
    "id": "p08",
    "casual": "これ、どう？",
    "polite": "こちらでよろしいでしょうか。",
    "meaning": "Apakah ini sudah sesuai?",
    "situation": "Konfirmasi"
  },
  {
    "id": "p09",
    "casual": "先に帰るね",
    "polite": "お{先|さき}に{失礼|しつれい}します。",
    "meaning": "Saya pulang duluan.",
    "situation": "Pulang kerja"
  },
  {
    "id": "p10",
    "casual": "おつかれ",
    "polite": "お{疲|つか}れ{様|さま}です。",
    "meaning": "Terima kasih atas kerja kerasnya.",
    "situation": "Salam"
  },
  {
    "id": "p11",
    "casual": "ありがとう",
    "polite": "ありがとうございます。",
    "meaning": "Terima kasih.",
    "situation": "Salam"
  },
  {
    "id": "p12",
    "casual": "いつもありがとう",
    "polite": "いつもお{世話|せわ}になっております。",
    "meaning": "Terima kasih atas kerja samanya selama ini.",
    "situation": "Email/Telepon"
  },
  {
    "id": "p13",
    "casual": "誰？",
    "polite": "どちら{様|さま}でしょうか。",
    "meaning": "Maaf, dengan siapa saya bicara?",
    "situation": "Telepon"
  },
  {
    "id": "p14",
    "casual": "今いない",
    "polite": "ただいま{席|せき}を{外|はず}しております。",
    "meaning": "Saat ini sedang tidak di tempat.",
    "situation": "Telepon"
  },
  {
    "id": "p15",
    "casual": "あとで電話させる",
    "polite": "{後|のち}ほど{折|お}り{返|かえ}しお{電話|でんわ}いたします。",
    "meaning": "Nanti kami telepon kembali.",
    "situation": "Telepon"
  },
  {
    "id": "p16",
    "casual": "ちょっといい？",
    "polite": "{今|いま}、お{時間|じかん}よろしいでしょうか。",
    "meaning": "Apakah ada waktu sebentar?",
    "situation": "Meminta"
  },
  {
    "id": "p17",
    "casual": "休みたい",
    "polite": "{休|やす}ませていただけないでしょうか。",
    "meaning": "Bolehkah saya izin libur?",
    "situation": "Izin"
  },
  {
    "id": "p18",
    "casual": "遅れる",
    "polite": "{申|もう}し{訳|わけ}ございません、{遅|おく}れてしまいます。",
    "meaning": "Mohon maaf, saya akan terlambat.",
    "situation": "Izin"
  },
  {
    "id": "p19",
    "casual": "手伝って",
    "polite": "お{手伝|てつだ}いいただけますか。",
    "meaning": "Bisakah Anda membantu saya?",
    "situation": "Meminta"
  },
  {
    "id": "p20",
    "casual": "手伝おうか？",
    "polite": "お{手伝|てつだ}いしましょうか。",
    "meaning": "Bolehkah saya bantu?",
    "situation": "Menawarkan"
  },
  {
    "id": "p21",
    "casual": "知らない",
    "polite": "{存|ぞん}じません。",
    "meaning": "Saya tidak tahu.",
    "situation": "Menjawab"
  },
  {
    "id": "p22",
    "casual": "言っとく",
    "polite": "お{伝|つた}えしておきます。",
    "meaning": "Akan saya sampaikan.",
    "situation": "Telepon"
  },
  {
    "id": "p23",
    "casual": "送ったよ",
    "polite": "お{送|おく}りいたしました。",
    "meaning": "Sudah saya kirimkan.",
    "situation": "Email"
  },
  {
    "id": "p24",
    "casual": "よろしく",
    "polite": "よろしくお{願|ねが}いいたします。",
    "meaning": "Mohon kerja samanya.",
    "situation": "Email/Salam"
  }
];

export const KEIGO_TEORI: KeigoTeori[] = [
  {
    "id": "t01",
    "term": "丁寧語",
    "reading": "ていねいご",
    "title": "Teineigo — Bahasa sopan",
    "text": "Bentuk sopan dasar: 〜です / 〜ます. Dipakai ke rekan kerja, orang yang belum akrab, dan dalam situasi kerja umum.",
    "example": "{行|い}く → {行|い}きます"
  },
  {
    "id": "t02",
    "term": "尊敬語",
    "reading": "そんけいご",
    "title": "Sonkeigo — Meninggikan orang lain",
    "text": "Dipakai untuk TINDAKAN ATASAN / TAMU / KLIEN. Subjeknya orang lain, bukan diri sendiri.",
    "example": "{部長|ぶちょう}が{来|こ}られます / いらっしゃいます"
  },
  {
    "id": "t03",
    "term": "謙譲語",
    "reading": "けんじょうご",
    "title": "Kenjougo — Merendahkan diri",
    "text": "Dipakai untuk TINDAKAN DIRI SENDIRI / PIHAK SENDIRI terhadap atasan atau tamu.",
    "example": "{私|わたし}が{伺|うかが}います"
  },
  {
    "id": "t04",
    "term": "お／ご〜になる",
    "reading": "おごになる",
    "title": "Pola Sonkeigo",
    "text": "お + kata kerja bentuk ます(tanpa ます) + になる. Kata benda Sino-Jepang memakai ご.",
    "example": "お{待|ま}ちになる・ご{確認|かくにん}になる"
  },
  {
    "id": "t05",
    "term": "お／ご〜する",
    "reading": "おごする",
    "title": "Pola Kenjougo",
    "text": "お + kata kerja bentuk ます(tanpa ます) + する / いたす.",
    "example": "お{持|も}ちします・ご{説明|せつめい}いたします"
  },
  {
    "id": "t06",
    "term": "〜ていただけますか",
    "reading": "ていただけますか",
    "title": "Meminta dengan sopan",
    "text": "Bentuk permintaan halus. Lebih sopan lagi: 〜ていただけないでしょうか.",
    "example": "ご{確認|かくにん}いただけますか"
  },
  {
    "id": "t07",
    "term": "ウチとソト",
    "reading": "うちとそと",
    "title": "Dalam vs Luar",
    "text": "Saat bicara dengan orang LUAR perusahaan, atasan sendiri pun memakai kenjougo dan tanpa さん. Contoh: 「{部長|ぶちょう}の{田中|たなか}は{席|せき}を{外|はず}しております」.",
    "example": "{田中|たなか}は{外出|がいしゅつ}しております"
  },
  {
    "id": "t08",
    "term": "二重敬語",
    "reading": "にじゅうけいご",
    "title": "Keigo ganda (salah)",
    "text": "Kesalahan umum: menumpuk dua keigo. 「おっしゃられる」 ✕ → 「おっしゃる」 ○.",
    "example": "ご{覧|らん}になられる ✕ → ご{覧|らん}になる ○"
  }
];

export const KUIS_KEIGO: KuisKeigo[] = [
  {
    "id": "q01",
    "q": "部長が会議室に（　）。",
    "options": [
      "参ります",
      "いらっしゃいます",
      "おります",
      "伺います"
    ],
    "answer": 1,
    "explain": "Tindakan atasan → sonkeigo いらっしゃる."
  },
  {
    "id": "q02",
    "q": "明日、私がそちらに（　）。",
    "options": [
      "いらっしゃいます",
      "お越しになります",
      "伺います",
      "なさいます"
    ],
    "answer": 2,
    "explain": "Tindakan diri sendiri → kenjougo 伺う."
  },
  {
    "id": "q03",
    "q": "「食べる」の尊敬語は？",
    "options": [
      "いただく",
      "召し上がる",
      "拝見する",
      "申す"
    ],
    "answer": 1,
    "explain": "召し上がる untuk orang lain."
  },
  {
    "id": "q04",
    "q": "「見る」の謙譲語は？",
    "options": [
      "ご覧になる",
      "拝見する",
      "お目にかかる",
      "拝読する"
    ],
    "answer": 1,
    "explain": "拝見する = melihat (merendah)."
  },
  {
    "id": "q05",
    "q": "Atasan memberi perintah. Jawaban paling tepat:",
    "options": [
      "わかった",
      "了解です",
      "承知いたしました",
      "オッケーです"
    ],
    "answer": 2,
    "explain": "承知いたしました paling sopan untuk atasan."
  },
  {
    "id": "q06",
    "q": "Telepon dari klien, Tanaka-buchou sedang tidak ada:",
    "options": [
      "田中部長さんはいません",
      "田中部長はいらっしゃいません",
      "田中は席を外しております",
      "田中さんはお休みです"
    ],
    "answer": 2,
    "explain": "ウチとソト: ke pihak luar, atasan sendiri tanpa gelar + kenjougo."
  },
  {
    "id": "q07",
    "q": "「言う」の謙譲語は？",
    "options": [
      "おっしゃる",
      "申す",
      "言われる",
      "お言いになる"
    ],
    "answer": 1,
    "explain": "申す / 申し上げる."
  },
  {
    "id": "q08",
    "q": "Mana yang termasuk keigo ganda (salah)?",
    "options": [
      "おっしゃる",
      "おっしゃられる",
      "申し上げる",
      "いらっしゃる"
    ],
    "answer": 1,
    "explain": "おっしゃる sudah sonkeigo; + られる jadi dobel."
  },
  {
    "id": "q09",
    "q": "Pulang lebih dulu dari rekan kerja:",
    "options": [
      "バイバイ",
      "お先に失礼します",
      "お疲れ様でした",
      "さようなら"
    ],
    "answer": 1,
    "explain": "Salam standar saat pulang duluan."
  },
  {
    "id": "q10",
    "q": "「知っている」の尊敬語は？",
    "options": [
      "存じている",
      "ご存じだ",
      "お知りになる",
      "知っておられる"
    ],
    "answer": 1,
    "explain": "ご存じです."
  },
  {
    "id": "q11",
    "q": "「確認してください」をより丁寧に：",
    "options": [
      "確認しろ",
      "ご確認いただけますでしょうか",
      "確認してね",
      "確認しなさい"
    ],
    "answer": 1,
    "explain": "〜いただけますでしょうか = permintaan sangat sopan."
  },
  {
    "id": "q12",
    "q": "「ある」の丁重語は？",
    "options": [
      "ございます",
      "いらっしゃいます",
      "おります",
      "なさいます"
    ],
    "answer": 0,
    "explain": "ある → ございます."
  },
  {
    "id": "q13",
    "q": "Tamu datang ke kantor. Anda menyuruhnya duduk:",
    "options": [
      "座って",
      "どうぞお掛けください",
      "座りなさい",
      "座ってもいい"
    ],
    "answer": 1,
    "explain": "お掛けになる = sonkeigo 座る."
  },
  {
    "id": "q14",
    "q": "「会う」の謙譲語は？",
    "options": [
      "お会いになる",
      "お目にかかる",
      "ご覧に入れる",
      "お越しになる"
    ],
    "answer": 1,
    "explain": "お目にかかる."
  },
  {
    "id": "q15",
    "q": "Saat menelpon: 'Terima kasih atas kerja samanya selama ini'",
    "options": [
      "いつもありがとう",
      "いつもお世話になっております",
      "よろしくね",
      "どうも"
    ],
    "answer": 1,
    "explain": "Pembuka standar telepon/email bisnis."
  }
];
