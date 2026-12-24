import type { LocalePage } from '../types';

const page: LocalePage = {
  title: 'Roda Putar Online – Undian Nama Gratis dan Acak',
  description: 'Tulis nama, putar rodanya: pemenang acak dalam hitungan detik. Roda putar gratis tanpa daftar, memakai pengacak kriptografis dari browser.',
  h1: 'Roda putar online',
  sub: 'Tulis nama lalu putar. Gratis, tanpa daftar',
  stepsTitle: 'Cara mengundi dengan roda putar',
  steps: [
    { t: 'Tulis nama', d: 'Satu nama atau pilihan per baris. Bisa juga ditempel dari Excel atau Google Spreadsheet.' },
    { t: 'Putar roda', d: 'Klik bagian tengah roda atau tombolnya. Roda berputar, melambat, lalu berhenti di satu nama.' },
    { t: 'Umumkan pemenang', d: 'Pemenang tampil besar. “Hapus pemenang & putar lagi” langsung mengundi yang berikutnya.' },
  ],
  fairTitle: 'Undian adil yang bisa dijelaskan',
  fairLede: 'Kalau hadiah atau giliran bergantung pada hasilnya, “percaya saja” tidak cukup.',
  fair: [
    { t: 'Acak secara kriptografis', d: 'Sebelum diputar, hasilnya belum ada: pengacak kriptografis browsermu yang memilih.' },
    { t: 'Daftar tetap milikmu', d: 'Daftar tetap di browsermu, kecuali kamu memilih untuk membagikan atau menerbitkan roda.' },
    { t: 'Hasil yang bisa diperiksa', d: 'Untuk giveaway berhadiah, “Undian resmi” menampilkan sidik jari sebelum diputar dan memberi sertifikat.' },
  ],
  toolsTitle: 'Alat lainnya',
  tools: [
    { href: '/bagi-kelompok', t: 'Bagi kelompok acak', d: 'Tempel daftar nama, bagi jadi kelompok sama besar dalam hitungan detik.' },
    { href: '/acak-urutan', t: 'Acak urutan', d: 'Acak daftar jadi urutan bernomor: presentasi, lomba, jadwal piket.' },
    { href: '/angka-acak', t: 'Angka acak', d: 'Satu atau beberapa angka dalam rentang pilihanmu, dengan atau tanpa pengulangan.' },
    { href: '/permainan-truth-or-dare', t: 'Truth or dare', d: 'Roda memilih siapa yang main, lalu 480 truth dan dare, dari anak-anak sampai pesta.' },
    { href: '/wheel-spinner-for-presentations', t: 'Undian resmi bersertifikat', d: 'Pemenang, cadangan, dan sertifikat yang bisa diperiksa (bahasa Inggris).' },
    { href: '/weighted-random-picker', t: 'Roda dengan persentase', d: 'Beri setiap pilihan peluangnya sendiri dalam persen (bahasa Inggris).' },
    { href: '/instagram-giveaway-picker', t: 'Giveaway Instagram', d: 'Semua komentar sebuah postingan dalam satu klik, tanpa duplikat (bahasa Inggris).' },
    { href: '/yes-no-wheel', t: 'Roda ya atau tidak', d: 'Bingung memutuskan? Biar roda yang menjawab: ya, tidak, atau mungkin (bahasa Inggris).' },
  ],
  faqTitle: 'Pertanyaan umum',
  faq: [
    { q: 'Bagaimana cara mengundi secara online?', a: 'Tulis satu nama per baris di daftar, lalu klik bagian tengah roda. Roda berhenti di nama yang dipilih secara acak. Gratis dan tanpa daftar.' },
    { q: 'Apakah undiannya benar-benar acak?', a: 'Ya. Pemenang dipilih oleh pengacak kriptografis browser (crypto.getRandomValues), bukan rumus yang bisa ditebak. Setiap nama punya peluang yang sama, kecuali kamu sendiri mengubahnya.' },
    { q: 'Bisakah memilih beberapa pemenang?', a: 'Bisa. Setelah setiap putaran, “Hapus pemenang & putar lagi” mengeluarkan nama itu dan memutar lagi: tidak ada yang menang dua kali.' },
    { q: 'Apakah nama yang saya tulis dikirim ke mana pun?', a: 'Hanya jika kamu membagikan atau menerbitkan roda. Selain itu, daftar tetap di browsermu. “Bagikan” menyimpan salinan di balik tautan pendek agar orang yang kamu kirimi tautan itu bisa membuka roda yang sama, dan “Terbitkan” mengirim roda ke galeri publik. Jendela berbagi juga menawarkan tautan yang tidak menyimpan apa pun: nama ada setelah tanda #, dan bagian itu tidak dikirim ke server.' },
    { q: 'Bisakah dipakai untuk giveaway di Instagram?', a: 'Bisa. Umumkan dulu syarat ikut dan cara undiannya, lalu rekam layar saat roda diputar. Kalau butuh sertifikat, pakai halaman “Undian resmi”.' },
  ],
};
export default page;
