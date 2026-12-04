import { Footer } from '@/components/footer';
import { ForgotPasswordForm } from '@/components/forgot-password-form';

export const metadata = {
  title: 'Lupa Kata Sandi',
  description: 'Minta tautan untuk mengatur ulang kata sandi akun KARSA.',
};

export default function LupaSandiPage() {
  return (
    <>
      <ForgotPasswordForm />
      <Footer compact />
    </>
  );
}
