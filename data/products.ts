import type { Category, Product, ProductVariant } from '@/lib/types';

const photo = (id: string, width = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

const sizes = (stocks: number[] = [12, 18, 9, 4]) =>
  ['S', 'M', 'L', 'XL'].map((size, index) => ({ size, stock: stocks[index] ?? 0 }));

const variant = (color: string, hex: string, stocks?: number[]): ProductVariant => ({
  color,
  hex,
  sizes: sizes(stocks),
});

export const products: Product[] = [
  {
    id: 'p-001',
    slug: 'karsa-linen-oversized-shirt',
    name: 'Karsa Linen Oversized Shirt (Olive Grey)',
    sku: 'KRS-AT-001',
    category: 'atasan',
    material: '100% Linen Prancis',
    price: 349000,
    compareAtPrice: 410000,
    rating: 4.9,
    reviewCount: 128,
    sold: 342,
    labels: ['15% OFF', 'Best Seller'],
    images: [
      photo('1598033129183-c4f50c736f10'),
      photo('1551232864-3f0890e580d9'),
      photo('1503342217505-b0a15ec3261c'),
      photo('1483985988355-763728e1935b'),
    ],
    description:
      'Kemeja oversized dari linen Prancis yang jatuh alami di badan. Jahitan tailor dengan kerah terbuka dan lengan berekor, dibuat dalam jumlah kecil oleh penjahit lokal di Medan.',
    series: 'Seri Serat Alami 01',
    variants: [
      variant('Olive Grey', '#8A8D76'),
      variant('Natural', '#D8CBB4'),
      variant('Hitam', '#2B2A27', [6, 11, 5, 0]),
    ],
  },
  {
    id: 'p-002',
    slug: 'kemeja-kerah-terbuka-linen',
    name: 'Kemeja Kerah Terbuka Linen',
    sku: 'KRS-AT-002',
    category: 'atasan',
    material: 'Linen Ringan 160 GSM',
    price: 389000,
    compareAtPrice: 459000,
    rating: 4.8,
    reviewCount: 96,
    sold: 218,
    labels: ['Best Seller'],
    images: [
      photo('1515886657613-9f3515b0c78f'),
      photo('1490481651871-ab68de25d43d'),
      photo('1529139574466-a303027c1d8b'),
      photo('1539109136881-3be0616acf4b'),
    ],
    description:
      'Kerah terbuka yang sejuk, potongan lurus yang tidak mengikat. Cuci tangan atau mesin dengan air dingin agar serat linen tetap awet.',
    series: 'Seri Serat Alami 01',
    variants: [
      variant('Cream', '#E9DFC9'),
      variant('Terracotta', '#B15B3D', [4, 9, 7, 2]),
      variant('Sage', '#9AA891'),
    ],
  },
  {
    id: 'p-003',
    slug: 'kaos-kotak-boxy-heavyweight',
    name: 'Kaos Kotak Boxy Heavyweight 24s',
    sku: 'KRS-AT-003',
    category: 'atasan',
    material: 'Katun Kombed 24s',
    price: 219000,
    rating: 4.7,
    reviewCount: 74,
    sold: 189,
    labels: ['Best Seller'],
    images: [
      photo('1562157873-818bc0726f68'),
      photo('1509631179647-0177331693ae'),
      photo('1487222477894-8943e31ef7b2'),
      photo('1525507119028-ed4c629a60a3'),
    ],
    description:
      'Kaos boxy dengan gramasi tebal dan jahitan rantai di bagian bahu. Potongan kotak yang pas untuk layered look.',
    series: 'Seri Dasar Karsa',
    variants: [
      variant('Natural', '#D8CBB4'),
      variant('Hitam', '#2B2A27'),
      variant('Navy', '#334154', [8, 14, 6, 3]),
    ],
  },
  {
    id: 'p-004',
    slug: 'pleated-studio-trousers',
    name: 'Pleated Studio Trousers',
    sku: 'KRS-BW-004',
    category: 'bawahan',
    material: 'Linen Blend Twill',
    price: 389000,
    rating: 4.9,
    reviewCount: 112,
    sold: 275,
    labels: ['Edisi Terbatas'],
    images: [
      photo('1594633312681-425c7b97ccd1'),
      photo('1473966968600-fa801b869a1a'),
      photo('1483985988355-763728e1935b'),
      photo('1434389677669-e08b4cac3105'),
    ],
    description:
      'Celana lipit dengan garis yang rapi dan jatuh tegak. Dibuat dari campuran linen dan katun yang ringan, cocok untuk kerja atau acara santai.',
    series: 'Seri Studio 04',
    variants: [
      variant('Olive Grey', '#8A8D76'),
      variant('Hitam', '#2B2A27', [10, 16, 12, 5]),
      variant('Cokelat', '#6E5844'),
    ],
  },
  {
    id: 'p-005',
    slug: 'celana-lipit-pleated-wide',
    name: 'Celana Lipit Pleated Wide',
    sku: 'KRS-BW-005',
    category: 'bawahan',
    material: 'Katun Kanvas Ringan',
    price: 479000,
    compareAtPrice: 549000,
    rating: 4.8,
    reviewCount: 63,
    sold: 134,
    labels: ['10% OFF'],
    images: [
      photo('1473966968600-fa801b869a1a'),
      photo('1594633312681-425c7b97ccd1'),
      photo('1487222477894-8943e31ef7b2'),
      photo('1576995853123-5a10305d93c0'),
    ],
    description:
      'Siluet lebar dengan dua lipit depan dan saku samping yang dalam. Kain kanvas ringan yang tetap berbentuk setelah dicuci.',
    series: 'Seri Studio 04',
    variants: [
      variant('Natural', '#D8CBB4'),
      variant('Terracotta', '#B15B3D', [5, 8, 6, 0]),
    ],
  },
  {
    id: 'p-006',
    slug: 'bermuda-short-twill-ringan',
    name: 'Bermuda Short Twill Ringan',
    sku: 'KRS-BW-006',
    category: 'bawahan',
    material: 'Twill Katun 180 GSM',
    price: 269000,
    rating: 4.6,
    reviewCount: 41,
    sold: 97,
    labels: [],
    images: [
      photo('1576995853123-5a10305d93c0'),
      photo('1473966968600-fa801b869a1a'),
      photo('1503342217505-b0a15ec3261c'),
      photo('1594633312681-425c7b97ccd1'),
    ],
    description:
      'Celana pendek selutut dengan potongan rapi dan kain twill yang tidak mudah kusut. Pas dipakai saat musim panas.',
    series: 'Seri Harian',
    variants: [
      variant('Sage', '#9AA891'),
      variant('Cream', '#E9DFC9', [9, 13, 7, 2]),
    ],
  },
  {
    id: 'p-007',
    slug: 'utility-drawstring-shorts',
    name: 'Utility Drawstring Shorts',
    sku: 'KRS-BW-007',
    category: 'bawahan',
    material: 'Kanvas Katun 200 GSM',
    price: 269000,
    rating: 4.5,
    reviewCount: 38,
    sold: 86,
    labels: ['Edisi Terbatas'],
    images: [
      photo('1473966968600-fa801b869a1a'),
      photo('1576995853123-5a10305d93c0'),
      photo('1525507119028-ed4c629a60a3'),
      photo('1434389677669-e08b4cac3105'),
    ],
    description:
      'Celana pendek utilitas dengan tali serut dan enam saku fungsional. Kanvas yang lembut namun tetap terstruktur.',
    series: 'Seri Harian',
    variants: [
      variant('Olive Grey', '#8A8D76'),
      variant('Hitam', '#2B2A27', [7, 10, 4, 0]),
    ],
  },
  {
    id: 'p-008',
    slug: 'jaket-luaran-modular-kanvas',
    name: 'Jaket Luaran Modular Kanvas',
    sku: 'KRS-LU-008',
    category: 'luaran',
    material: 'Kanvas Katun 280 GSM',
    price: 549000,
    rating: 4.9,
    reviewCount: 57,
    sold: 121,
    labels: ['Edisi Terbatas', 'Best Seller'],
    images: [
      photo('1551028719-00167b16eac5'),
      photo('1591047139829-d91aecb6caea'),
      photo('1515886657613-9f3515b0c78f'),
      photo('1544022613-e87ca75a784a'),
    ],
    description:
      'Jaket luaran dengan detail modular dan resleting dua arah. Kanvas tebal yang melindungi dari angin tanpa terasa berat.',
    series: 'Seri Luaran',
    variants: [
      variant('Cokelat', '#6E5844'),
      variant('Hitam', '#2B2A27', [6, 9, 5, 2]),
      variant('Sage', '#9AA891'),
    ],
  },
  {
    id: 'p-009',
    slug: 'oversized-raw-linen-kimono',
    name: 'Oversized Raw Linen Kimono',
    sku: 'KRS-LU-009',
    category: 'luaran',
    material: 'Raw Linen 150 GSM',
    price: 629000,
    compareAtPrice: 699000,
    rating: 4.8,
    reviewCount: 44,
    sold: 78,
    labels: ['10% OFF'],
    images: [
      photo('1516762689617-e1cffcef479d'),
      photo('1539109136881-3be0616acf4b'),
      photo('1483985988355-763728e1935b'),
      photo('1490481651871-ab68de25d43d'),
    ],
    description:
      'Kimono longgar dari linen mentah dengan tekstur alami. Bisa dipakai sebagai luaran atau sebagai bagian dari tampilan layered.',
    series: 'Seri Luaran',
    variants: [
      variant('Natural', '#D8CBB4'),
      variant('Terracotta', '#B15B3D', [5, 7, 3, 0]),
    ],
  },
  {
    id: 'p-010',
    slug: 'kemeja-mandar-poplin-monokrom',
    name: 'Kemeja Mandar Poplin Monokrom',
    sku: 'KRS-AT-010',
    category: 'atasan',
    material: 'Poplin Katun Mesir',
    price: 349000,
    rating: 4.7,
    reviewCount: 68,
    sold: 156,
    labels: [],
    images: [
      photo('1598033129183-c4f50c736f10'),
      photo('1503342217505-b0a15ec3261c'),
      photo('1562157873-818bc0726f68'),
      photo('1487222477894-8943e31ef7b2'),
    ],
    description:
      'Kemeja mandar dengan kerah kecil dan poplin yang halus. Versi ringkas dari seragam kerja yang relevan dipakai sehari-hari.',
    series: 'Seri Serat Alami 02',
    variants: [
      variant('Hitam', '#2B2A27'),
      variant('Cream', '#E9DFC9'),
      variant('Navy', '#334154', [9, 12, 7, 3]),
    ],
  },
  {
    id: 'p-011',
    slug: 'everyday-canvas-carrier-bag',
    name: 'Everyday Canvas Carrier Bag',
    sku: 'KRS-AK-011',
    category: 'aksesoris',
    material: 'Kanvas Katun 340 GSM',
    price: 225000,
    rating: 4.8,
    reviewCount: 91,
    sold: 264,
    labels: ['Best Seller'],
    images: [
      photo('1590874103328-eac38a683ce7'),
      photo('1584917865442-de89df76afd3'),
      photo('1544022613-e87ca75a784a'),
      photo('1489987707025-afc232f7ea0f'),
    ],
    description:
      'Tote bag kanvas tebal dengan tali panjang dan saku dalam. Cukup luas untuk laptop 14 inci dan botol minum.',
    series: 'Seri Aksesoris',
    variants: [
      variant('Natural', '#D8CBB4'),
      variant('Hitam', '#2B2A27'),
      variant('Terracotta', '#B15B3D', [14, 20, 15, 8]),
    ],
  },
  {
    id: 'p-012',
    slug: 'architectural-leather-mules',
    name: 'Architectural Leather Mules',
    sku: 'KRS-AK-012',
    category: 'aksesoris',
    material: 'Kulit Sapi Vegetable Tanned',
    price: 479000,
    rating: 4.6,
    reviewCount: 29,
    sold: 64,
    labels: ['Edisi Terbatas'],
    images: [
      photo('1549298916-b41d501d3772'),
      photo('1509631179647-0177331693ae'),
      photo('1525507119028-ed4c629a60a3'),
      photo('1584917865442-de89df76afd3'),
    ],
    description:
      'Sepatu mules dengan garis geometris dan sol yang empuk. Dibuat oleh pengrajin kulit lokal dengan proses penyamaman nabati.',
    series: 'Seri Aksesoris',
    variants: [
      variant('Cokelat', '#6E5844', [4, 6, 5, 2]),
      variant('Hitam', '#2B2A27', [3, 5, 4, 0]),
    ],
  },
  {
    id: 'p-013',
    slug: 'kaos-lengan-panjang-heavyweight',
    name: 'Kaos Lengan Panjang Heavyweight',
    sku: 'KRS-AT-013',
    category: 'atasan',
    material: 'Katun Kombed 24s',
    price: 259000,
    rating: 4.6,
    reviewCount: 52,
    sold: 143,
    labels: [],
    images: [
      photo('1562157873-818bc0726f68'),
      photo('1487222477894-8943e31ef7b2'),
      photo('1525507119028-ed4c629a60a3'),
      photo('1503342217505-b0a15ec3261c'),
    ],
    description:
      'Kaos lengan panjang dengan leher tebal dan potongan yang tidak menyusut. Lapisan dasar yang nyaman untuk cuaca dingin.',
    series: 'Seri Dasar Karsa',
    variants: [
      variant('Cream', '#E9DFC9'),
      variant('Olive Grey', '#8A8D76', [8, 12, 6, 3]),
    ],
  },
  {
    id: 'p-014',
    slug: 'linen-blend-wide-pants',
    name: 'Linen Blend Wide Pants',
    sku: 'KRS-BW-014',
    category: 'bawahan',
    material: 'Linen Blend Ringan',
    price: 419000,
    rating: 4.7,
    reviewCount: 47,
    sold: 102,
    labels: [],
    images: [
      photo('1594633312681-425c7b97ccd1'),
      photo('1483985988355-763728e1935b'),
      photo('1473966968600-fa801b869a1a'),
      photo('1576995853123-5a10305d93c0'),
    ],
    description:
      'Celana lebar dengan pinggang karet yang tetap rapi. Kombinasi linen dan katun memberi jatuh yang lembut sepanjang hari.',
    series: 'Seri Studio 04',
    variants: [
      variant('Natural', '#D8CBB4'),
      variant('Hitam', '#2B2A27', [11, 15, 9, 4]),
      variant('Sage', '#9AA891'),
    ],
  },
  {
    id: 'p-015',
    slug: 'canvas-tote-mini',
    name: 'Canvas Tote Mini',
    sku: 'KRS-AK-015',
    category: 'aksesoris',
    material: 'Kanvas Katun 300 GSM',
    price: 165000,
    rating: 4.5,
    reviewCount: 35,
    sold: 118,
    labels: [],
    images: [
      photo('1584917865442-de89df76afd3'),
      photo('1590874103328-eac38a683ce7'),
      photo('1489987707025-afc232f7ea0f'),
      photo('1544022613-e87ca75a784a'),
    ],
    description:
      'Versi kecil dari carrier bag untuk membawa kebutuhan harian. Tetap dibuat dari kanvas yang sama kuatnya.',
    series: 'Seri Aksesoris',
    variants: [
      variant('Natural', '#D8CBB4'),
      variant('Terracotta', '#B15B3D', [12, 16, 10, 6]),
    ],
  },
];

export const featuredProducts = products.slice(0, 4);

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getProductsByCategory(category: Category): Product[] {
  return products.filter((product) => product.category === category);
}

export function getCategoryCounts(): Record<Category, number> {
  return products.reduce(
    (counts, product) => {
      counts[product.category] += 1;
      return counts;
    },
    { atasan: 0, bawahan: 0, luaran: 0, aksesoris: 0 } as Record<Category, number>,
  );
}
