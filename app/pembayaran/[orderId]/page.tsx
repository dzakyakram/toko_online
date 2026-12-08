import { Footer } from '@/components/footer';
import { PaymentView } from '@/components/payment-view';

export const metadata = {
  title: 'Pembayaran',
  description: 'Selesaikan pembayaran pesanan KARSA lewat Midtrans (mode sandbox untuk demo).',
};

export default function PembayaranPage({ params }: { params: { orderId: string } }) {
  return (
    <>
      <PaymentView key={params.orderId} orderId={params.orderId} />
      <Footer compact />
    </>
  );
}
