import { describe, expect, it } from 'vitest';
import { featuredProducts, getCategoryCounts, getProductBySlug, getProductsByCategory, products } from '@/data/products';
import { journalEntries, getJournalEntry } from '@/data/journal';

describe('data produk', () => {
  it('memiliki minimal 12 produk (PRD bagian 11)', () => {
    expect(products.length).toBeGreaterThanOrEqual(12);
  });

  it('id, slug, dan SKU unik', () => {
    for (const key of ['id', 'slug', 'sku'] as const) {
      const values = products.map((product) => product[key]);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it('harga valid dan harga coret selalu lebih tinggi dari harga jual', () => {
    for (const product of products) {
      expect(product.price).toBeGreaterThan(0);
      if (product.compareAtPrice) expect(product.compareAtPrice).toBeGreaterThan(product.price);
    }
  });

  it('setiap produk punya foto, varian, dan ukuran', () => {
    for (const product of products) {
      expect(product.images.length).toBeGreaterThan(0);
      expect(product.variants.length).toBeGreaterThan(0);
      for (const variant of product.variants) expect(variant.sizes.length).toBeGreaterThan(0);
    }
  });

  it('Pleated Studio Trousers Rp 389.000 dan Karsa Linen Oversized Shirt Rp 349.000', () => {
    expect(getProductBySlug('pleated-studio-trousers')?.price).toBe(389000);
    expect(getProductBySlug('karsa-linen-oversized-shirt')?.price).toBe(349000);
  });

  it('jumlah kategori dihitung dari data nyata', () => {
    const counts = getCategoryCounts();
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(products.length);
    expect(counts.atasan).toBe(getProductsByCategory('atasan').length);
  });

  it('getProductBySlug mengembalikan undefined untuk slug yang tidak ada', () => {
    expect(getProductBySlug('tidak-ada')).toBeUndefined();
  });

  it('produk unggulan berjumlah empat', () => {
    expect(featuredProducts).toHaveLength(4);
  });
});

describe('data jurnal', () => {
  it('slug unik dan dapat ditemukan', () => {
    const slugs = journalEntries.map((entry) => entry.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const entry of journalEntries) expect(getJournalEntry(entry.slug)).toBe(entry);
  });

  it('setiap tulisan punya isi', () => {
    for (const entry of journalEntries) expect(entry.body.length).toBeGreaterThan(0);
  });
});
