import { CartView } from '@/components/cart-view';
import { Footer } from '@/components/footer';

export const metadata = { title: 'Keranjang Belanja' };

export default function KeranjangPage() {
  return (
    <>
      <CartView />
      <Footer />
    </>
  );
}
