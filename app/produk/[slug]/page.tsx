import { notFound } from 'next/navigation';
import { Footer } from '@/components/footer';
import { ProductDetail } from '@/components/product-detail';
import { getProductBySlug, products } from '@/data/products';

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const product = getProductBySlug(params.slug);
  return { title: product?.name ?? 'Produk tidak ditemukan' };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = getProductBySlug(params.slug);
  if (!product) notFound();

  const related = products.filter((item) => item.id !== product.id).slice(0, 6);

  return (
    <>
      <div className="pt-2 pb-20">
        <ProductDetail product={product} related={related} />
      </div>
      <Footer />
    </>
  );
}
