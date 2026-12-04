import { AddressManager } from '@/components/address-manager';
import { Breadcrumb } from '@/components/breadcrumb';
import { Footer } from '@/components/footer';
import { SplitHeading } from '@/components/split-heading';
import { containerClass } from '@/lib/styles';

export const metadata = {
  title: 'Daftar Alamat',
};

export default function AlamatPage() {
  return (
    <>
      <div className={containerClass}>
        <div className="py-10">
          <Breadcrumb items={[{ label: 'Akun Saya', href: '/akun' }, { label: 'Alamat' }]} />
        </div>
        <SplitHeading as="h1" className="font-serif text-3xl sm:text-4xl">Daftar Alamat</SplitHeading>
        <p className="mt-2 text-sm text-ink-muted">Simpan alamat pengiriman agar checkout berikutnya lebih cepat.</p>
        <AddressManager />
      </div>
      <Footer compact />
    </>
  );
}
