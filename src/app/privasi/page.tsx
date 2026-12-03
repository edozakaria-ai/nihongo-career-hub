import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/other/LegalPage";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
const LEGAL_UPDATED = "3 Desember 2026";

export const metadata: Metadata = pageMetadata({
  title: "Kebijakan Privasi",
  description: "Bagaimana Nihongo Career Hub mengumpulkan, memakai, dan melindungi data Anda.",
  path: "/privasi",
});

export default function PrivasiPage() {
  return (
    <LegalPage title="Kebijakan Privasi" jp="プライバシーポリシー" updated={LEGAL_UPDATED}>
      <section>
        <p>
          Kebijakan ini menjelaskan data apa yang diproses saat Anda memakai {SITE_NAME} dan bagaimana data tersebut
          digunakan. Kami berupaya mengikuti prinsip pelindungan data pribadi yang berlaku di Indonesia.
        </p>
      </section>
      <section>
        <h2>1. Data yang disimpan di perangkat Anda</h2>
        <ul>
          <li>Progres Hafalan (flashcard), kata tersimpan ⭐, skor latihan, dan pilihan tema disimpan di browser Anda (localStorage).</li>
          <li>Data ini tidak dikirim ke server kami dan akan hilang jika Anda menghapus data browser.</li>
        </ul>
      </section>
      <section>
        <h2>2. Data yang diproses oleh layanan pihak ketiga</h2>
        <ul>
          <li><b className="text-ink">Terjemah:</b> teks yang Anda ketik dikirim ke layanan MyMemory untuk diterjemahkan. Jangan memasukkan data rahasia atau data pribadi.</li>
          <li><b className="text-ink">Input suara:</b> diproses oleh fitur pengenalan suara bawaan browser Anda (misalnya Google pada Chrome).</li>
          <li><b className="text-ink">Furigana:</b> kamus pembaca kanji diunduh dari CDN jsDelivr.</li>
          <li><b className="text-ink">Hosting:</b> situs di-hosting oleh Vercel, yang dapat mencatat data teknis seperti alamat IP dan jenis browser untuk keamanan dan kinerja.</li>
        </ul>
      </section>
      <section>
        <h2>3. Akun (jika tersedia)</h2>
        <p>
          Saat fitur akun aktif, kami akan menyimpan data seperti nama, email, dan progres belajar untuk menjalankan layanan.
          Data tersebut tidak dijual kepada pihak lain.
        </p>
      </section>
      <section>
        <h2>4. Hak Anda</h2>
        <ul>
          <li>Meminta akses, perbaikan, atau penghapusan data pribadi yang kami simpan.</li>
          <li>Menghapus data lokal kapan saja melalui pengaturan browser.</li>
        </ul>
      </section>
      <section>
        <h2>5. Perubahan kebijakan</h2>
        <p>Kebijakan ini dapat diperbarui. Tanggal pembaruan terakhir tercantum di bagian atas halaman.</p>
      </section>
      <section>
        <h2>6. Kontak</h2>
        <p>
          Pertanyaan atau permintaan terkait privasi:{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand-600 hover:underline dark:text-brand-300">
            {CONTACT_EMAIL}
          </a>
        </p>
      </section>
    </LegalPage>
  );
}
