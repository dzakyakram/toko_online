import { CheckoutView } from '@/components/checkout-view';
import { Footer } from '@/components/footer';

export const metadata = { title: 'Checkout & Pembayaran' };

export default function CheckoutPage() {
  return (
    <>
      <CheckoutView />
      <Footer compact />
    </>
  );
}
