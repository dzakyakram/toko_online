import { Footer } from '@/components/footer';
import { OrdersView } from '@/components/orders-view';

export const metadata = { title: 'Pesanan Saya' };

export default function PesananPage() {
  return (
    <>
      <OrdersView />
      <Footer />
    </>
  );
}
