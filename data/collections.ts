import { products } from '@/data/products';
import type { Product } from '@/lib/types';

export type Collection = {
  slug: string;
  name: string;
  /** Satu kalimat pendek di bawah judul. */
  tagline: string;
  /** Cerita singkat seri; hanya memuat hal yang memang ada pada data produk dan jurnal. */
  story: string;
  /** Nilai `series` pada data produk yang dikelompokkan ke koleksi ini. */
  series: string[];
};

/**
 * Koleksi dikurasi dari field `series` di data/products.ts.
 * Setiap seri harus masuk tepat satu koleksi (dijaga oleh tests/collections.test.ts).
 */
export const collections: Collection[] = [
  {
    slug: 'serat-alami',
    name: 'Serat Alami',
    tagline: 'Linen dan poplin untuk hari yang panas.',
    story:
      'Linen punya sirkulasi udara yang baik sehingga cocok untuk iklim tropis. Kemeja-kemeja di seri ini jatuh longgar dan ringan, lalu makin lembut setelah beberapa kali cuci.',
    series: ['Seri Serat Alami 01', 'Seri Serat Alami 02'],
  },
  {
    slug: 'studio-04',
    name: 'Studio 04',
    tagline: 'Celana lipit dengan siluet yang jatuh rapi.',
    story:
      'Tiga celana dengan lipit dan potongan lebar yang nyaman dipakai seharian. Bahannya dipilih supaya jatuhnya tetap rapi tanpa terasa kaku.',
    series: ['Seri Studio 04'],
  },
  {
    slug: 'dasar-karsa',
    name: 'Dasar KARSA',
    tagline: 'Kaos tebal yang strukturnya bertahan.',
    story:
      'Katun kombed 24s dengan gramasi lebih tebal agar bentuk boxy-nya tidak lemas setelah dicuci. Dibuat sebagai lapisan dasar untuk apa pun yang Anda pakai di atasnya.',
    series: ['Seri Dasar Karsa'],
  },
  {
    slug: 'harian',
    name: 'Harian',
    tagline: 'Celana pendek untuk akhir pekan.',
    story: 'Twill dan kanvas katun yang ringan tetapi kokoh, dengan potongan santai untuk dipakai berjalan, bukan untuk difoto.',
    series: ['Seri Harian'],
  },
  {
    slug: 'luaran',
    name: 'Luaran',
    tagline: 'Kanvas dan linen untuk lapisan terluar.',
    story:
      'Kanvas adalah anyaman rapat yang kuat, jadi kami memakainya untuk jaket. Kimono dari raw linen melengkapinya dengan pilihan yang lebih ringan.',
    series: ['Seri Luaran'],
  },
  {
    slug: 'kanvas-dan-kulit',
    name: 'Kanvas & Kulit',
    tagline: 'Tas dan alas kaki yang tahan dipakai.',
    story:
      'Tas dari kanvas tebal dan mules dari kulit sapi vegetable tanned. Keduanya makin berkarakter seiring pemakaian.',
    series: ['Seri Aksesoris'],
  },
  {
    slug: 'rajut-dan-tekstur',
    name: 'Rajut & Tekstur',
    tagline: 'Rajutan katun yang hangat dan bernapas.',
    story:
      'Kardigan, poncho, dan syal rajut bertekstur dari benang katun dan wol alami. Dibuat untuk pelapisan ringan di ruang berpendingin atau sore hari.',
    series: ['Seri Rajut & Tekstur'],
  },
  {
    slug: 'rumah-dan-santai',
    name: 'Rumah & Santai',
    tagline: 'Potongan longgar yang ringan untuk keseharian.',
    story:
      'Tunik linen cuci lembut, sweter rajut longgar, dan kemeja garis yang nyaman dipakai di rumah maupun saat keluar sebentar.',
    series: ['Seri Rumah & Santai'],
  },
  {
    slug: 'karya-lapangan',
    name: 'Karya Lapangan',
    tagline: 'Perlengkapan perjalanan dari kanvas lilin dan kulit.',
    story:
      'Ransel roll-top, tas selempang berlapis lilin, dan sandal kulit tali silang yang dirancang untuk tahan perjalanan jauh.',
    series: ['Seri Karya Lapangan'],
  },
  {
    slug: 'edisi-pengrajin',
    name: 'Edisi Pengrajin',
    tagline: 'Seri terbatas berbahan kulit penyamakan nabati.',
    story:
      'Jaket kulit dan satchel klasik yang dijahit satu per satu bersama pengrajin lokal. Warna alaminya akan membentuk patina seiring waktu.',
    series: ['Seri Edisi Pengrajin'],
  },
];

export type CollectionWithProducts = Collection & {
  products: Product[];
  priceMin: number;
  priceMax: number;
  materials: string[];
};

export function getCollectionsWithProducts(): CollectionWithProducts[] {
  return collections
    .map((collection) => {
      const items = products.filter((product) => collection.series.includes(product.series));
      const prices = items.map((product) => product.price);
      return {
        ...collection,
        products: items,
        priceMin: prices.length ? Math.min(...prices) : 0,
        priceMax: prices.length ? Math.max(...prices) : 0,
        materials: Array.from(new Set(items.map((product) => product.material))),
      };
    })
    .filter((collection) => collection.products.length > 0);
}
