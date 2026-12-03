import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/other/LegalPage";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
const LEGAL_UPDATED = "3 Desember 2026";

export const metadata: Metadata = pageMetadata({
  title: "Ketentuan Penggunaan",
  description: "Ketentuan penggunaan layanan Nihongo Career Hub.",
  path: "/ketentuan",
});

export default function KetentuanPage() {
  return (
    <LegalPage title="Ketentuan Penggunaan" jp="利用規約" updated={LEGAL_UPDATED}>
      <section>
        <p>
          Dengan mengakses dan menggunakan {SITE_NAME} (&quot;Layanan&quot;), Anda dianggap telah membaca dan menyetujui
          ketentuan berikut. Jika tidak setuju, mohon untuk tidak menggunakan Layanan.
        </p>
      </section>
      <section>
        <h2>1. Penggunaan Layanan</h2>
        <ul>
          <li>Layanan ditujukan untuk keperluan belajar bahasa Jepang dan informasi karier.</li>
          <li>Anda setuju tidak menyalahgunakan Layanan, termasuk mengganggu sistem, menyalin konten secara massal, atau memakai Layanan untuk tujuan melanggar hukum.</li>
        </ul>
      </section>
      <section>
        <h2>2. Konten dan hak cipta</h2>
        <ul>
          <li>Materi, desain, dan data di {SITE_NAME} dilindungi hak cipta, kecuali disebutkan lain.</li>
          <li>Anda boleh memakai materi untuk belajar pribadi, tetapi tidak untuk dijual kembali atau disebarkan ulang tanpa izin tertulis.</li>
        </ul>
      </section>
      <section>
        <h2>3. Terjemahan mesin dan akurasi</h2>
        <p>
          Fitur Terjemah, furigana otomatis, dan input suara memakai teknologi mesin sehingga hasilnya bisa kurang tepat. Jangan
          gunakan hasilnya sebagai satu-satunya acuan untuk dokumen resmi, kontrak, atau keperluan hukum.
        </p>
      </section>
      <section>
        <h2>4. Informasi lowongan</h2>
        <p>
          Informasi lowongan disediakan apa adanya. Kami tidak menjamin kebenaran setiap lowongan dan tidak terlibat dalam
          proses rekrutmen. Waspadai lowongan yang meminta biaya di muka.
        </p>
      </section>
      <section>
        <h2>5. Akun dan layanan berbayar</h2>
        <p>
          Beberapa fitur di masa mendatang mungkin memerlukan akun atau langganan berbayar. Ketentuan harga, pembayaran, dan
          pengembalian dana akan dijelaskan sebelum Anda berlangganan.
        </p>
      </section>
      <section>
        <h2>6. Batasan tanggung jawab</h2>
        <p>
          Layanan disediakan &quot;sebagaimana adanya&quot;. Kami berupaya menjaga Layanan tetap tersedia dan akurat, tetapi
          tidak menjamin bebas gangguan atau kesalahan, dan tidak bertanggung jawab atas kerugian akibat penggunaan Layanan.
        </p>
      </section>
      <section>
        <h2>7. Perubahan ketentuan</h2>
        <p>Ketentuan ini dapat diperbarui sewaktu-waktu. Tanggal pembaruan terakhir tercantum di bagian atas halaman.</p>
      </section>
      <section>
        <h2>8. Kontak</h2>
        <p>
          Pertanyaan tentang ketentuan ini dapat dikirim ke{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand-600 hover:underline dark:text-brand-300">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
