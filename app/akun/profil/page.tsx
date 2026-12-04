import { Breadcrumb } from '@/components/breadcrumb';
import { Footer } from '@/components/footer';
import { ProfileForm } from '@/components/profile-form';
import { SplitHeading } from '@/components/split-heading';
import { containerClass } from '@/lib/styles';

export const metadata = {
  title: 'Profil Saya',
};

export default function ProfilPage() {
  return (
    <>
      <div className={containerClass}>
        <div className="py-10">
          <Breadcrumb items={[{ label: 'Akun Saya', href: '/akun' }, { label: 'Profil' }]} />
        </div>
        <SplitHeading as="h1" className="font-serif text-3xl sm:text-4xl">Profil Saya</SplitHeading>
        <p className="mt-2 text-sm text-ink-muted">Perbarui data pribadi dan kata sandi akunmu.</p>
        <ProfileForm />
      </div>
      <Footer compact />
    </>
  );
}
