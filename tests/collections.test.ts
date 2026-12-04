import { describe, expect, it } from 'vitest';
import { collections, getCollectionsWithProducts } from '@/data/collections';
import { products } from '@/data/products';

describe('data koleksi', () => {
  it('slug koleksi unik', () => {
    const slugs = collections.map((collection) => collection.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('setiap produk masuk tepat satu koleksi', () => {
    const grouped = getCollectionsWithProducts().flatMap((collection) => collection.products.map((p) => p.id));
    expect(grouped.length).toBe(products.length);
    expect(new Set(grouped).size).toBe(products.length);
  });

  it('setiap koleksi punya produk dan rentang harga yang valid', () => {
    for (const collection of getCollectionsWithProducts()) {
      expect(collection.products.length).toBeGreaterThan(0);
      expect(collection.priceMin).toBeLessThanOrEqual(collection.priceMax);
    }
  });

  it('seri yang dirujuk koleksi benar-benar ada di data produk', () => {
    const known = new Set(products.map((product) => product.series));
    for (const collection of collections) {
      for (const series of collection.series) expect(known.has(series)).toBe(true);
    }
  });
});
