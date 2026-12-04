import { Footer } from '@/components/footer';
import { SuccessView } from '@/components/success-view';

export const metadata = { title: 'Pesanan Berhasil' };

export default function BerhasilPage({ params }: { params: { orderId: string } }) {
  return (
    <>
      <SuccessView orderId={params.orderId} />
      <Footer compact />
    </>
  );
}
