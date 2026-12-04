import { Footer } from '@/components/footer';
import { ResetPasswordForm } from '@/components/reset-password-form';

export const metadata = {
  title: 'Atur Ulang Kata Sandi',
};

export default function AturUlangSandiPage() {
  return (
    <>
      <ResetPasswordForm />
      <Footer compact />
    </>
  );
}
