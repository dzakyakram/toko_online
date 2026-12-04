import { Footer } from '@/components/footer';
import { PaymentView } from '@/components/payment-view';

export const metadata = {
  title: 'Pembayaran Simulasi',
  description: 'Halaman pembayaran simulasi KARSA — bukan transaksi nyata.',
};

export default function PembayaranPage({ params }: { params: { orderId: string } }) {
  return (
    <>
      <PaymentView orderId={params.orderId} />
      <Footer compact />
    </>
  );
}
