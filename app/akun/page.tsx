import { AccountView } from '@/components/account-view';
import { Footer } from '@/components/footer';

export const metadata = {
  title: 'Akun Saya',
};

export default function AkunPage() {
  return (
    <>
      <AccountView />
      <Footer compact />
    </>
  );
}
