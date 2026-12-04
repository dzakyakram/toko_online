export type JournalEntry = {
  slug: string;
  title: string;
  category: 'Proses' | 'Perawatan' | 'Material' | 'Studio';
  excerpt: string;
  date: string; // ISO
  readMinutes: number;
  author: string;
  cover: string;
  body: string[];
};

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;

export const journalEntries: JournalEntry[] = [
  {
    slug: 'mengapa-kami-menjahit-sedikit-demi-sedikit',
    title: 'Mengapa Kami Menjahit Sedikit Demi Sedikit',
    category: 'Proses',
    excerpt: 'Setiap seri kami dibatasi di bawah 30 potong. Ini alasan di balik keputusan yang terdengar tidak efisien itu.',
    date: '2026-11-18',
    readMinutes: 4,
    author: 'Raka',
    cover: img('photo-1483985988355-763728e1935b'),
    body: [
      'Di studio, satu potong busana melewati tangan yang sama dari awal sampai akhir: pola, potong, jahit, lalu pemeriksaan. Cara ini lambat, tetapi memudahkan kami menangkap cacat kecil sebelum sampai ke pembeli.',
      'Karena itu setiap seri kami batasi di bawah 30 potong. Jumlah sekecil ini membuat penjahit sempat memperhatikan detail seperti arah serat, kerapian kampuh, dan posisi kancing, bukan sekadar mengejar target harian.',
      'Konsekuensinya jelas: stok bisa habis cepat dan sebagian ukuran tidak selalu tersedia. Kami menerimanya, karena lebih baik membuat sedikit yang rapi daripada banyak yang biasa saja.',
      'Sisa kain dari pemotongan tidak dibuang. Potongan kecil kami kumpulkan untuk dijadikan lapisan dalam saku, tali, dan aksesoris.',
    ],
  },
  {
    slug: 'merawat-linen-agar-awet',
    title: 'Merawat Linen Agar Awet dan Tetap Nyaman',
    category: 'Perawatan',
    excerpt: 'Linen justru makin lembut seiring pemakaian, asalkan dicuci dengan cara yang tepat. Panduan singkat dari studio.',
    date: '2026-11-10',
    readMinutes: 3,
    author: 'Tim Studio KARSA',
    cover: img('photo-1598033129183-c4f50c736f10'),
    body: [
      'Linen terkenal mudah kusut, tetapi serat ini kuat dan menjadi lebih lembut setelah beberapa kali cuci. Kuncinya ada pada perlakuan yang lembut.',
      'Cuci dengan air dingin atau suam-suam kuku, gunakan deterjen yang lembut, dan hindari pemutih. Balik pakaian sebelum dicuci agar permukaan kain terlindungi dari gesekan.',
      'Setelah dicuci, jangan diperas keras. Tekan perlahan untuk membuang air, lalu jemur di tempat teduh. Sinar matahari langsung dalam waktu lama dapat memudarkan warna alami.',
      'Jika ingin tampilan lebih rapi, setrika saat kain masih sedikit lembap. Kerutan halus pada linen adalah karakter kainnya, jadi tidak perlu selalu dihilangkan sepenuhnya.',
    ],
  },
  {
    slug: 'mengenal-linen-katun-dan-kanvas',
    title: 'Mengenal Linen, Katun, dan Kanvas',
    category: 'Material',
    excerpt: 'Tiga serat alami yang kami pakai, dan bagaimana masing-masing memengaruhi jatuhnya busana.',
    date: '2026-11-02',
    readMinutes: 5,
    author: 'Raka',
    cover: img('photo-1490481651871-ab68de25d43d'),
    body: [
      'Linen berasal dari serat tanaman rami. Teksturnya sedikit kasar dengan sirkulasi udara yang baik, sehingga cocok untuk iklim tropis. Busana linen biasanya jatuh longgar dan ringan.',
      'Katun lebih halus dan stabil. Kami memakai katun dengan gramasi berbeda: ringan untuk kemeja, lebih tebal untuk kaos boxy yang strukturnya perlu bertahan.',
      'Kanvas adalah anyaman rapat yang kokoh. Kami menggunakannya untuk jaket luaran dan tas karena kuat menahan beban dan tetap enak dipakai setiap hari.',
      'Memilih serat bukan soal mana yang terbaik, melainkan mana yang paling sesuai dengan fungsi potongan itu sendiri.',
    ],
  },
  {
    slug: 'sehari-di-studio-karsa-medan',
    title: 'Sehari di Studio KARSA Medan',
    category: 'Studio',
    excerpt: 'Apa yang bisa Anda lihat dan coba ketika berkunjung langsung ke studio kami di Medan.',
    date: '2026-10-25',
    readMinutes: 3,
    author: 'Tim Studio KARSA',
    cover: img('photo-1590874103328-eac38a683ce7'),
    body: [
      'Studio kami berada di Medan Maimun dan terbuka untuk kunjungan. Anda bisa mencoba potongan secara langsung, memegang kainnya, dan bertanya soal ukuran sebelum memutuskan.',
      'Kami menyarankan reservasi lebih dulu lewat WhatsApp agar penjahit atau tim studio dapat menemani Anda. Jam buka dan petunjuk arah tersedia di halaman Beranda.',
      'Kunjungan juga cocok jika Anda ingin melihat proses pemotongan dan penjahitan dari dekat. Tidak ada kewajiban membeli.',
    ],
  },
];

export const getJournalEntry = (slug: string) => journalEntries.find((entry) => entry.slug === slug);
