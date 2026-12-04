import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { AuthProvider } from '@/components/auth-provider';
import { Header } from '@/components/header';
import { MotionProvider } from '@/components/motion-provider';
import { SmoothScroll } from '@/components/smooth-scroll';
import { ToastProvider } from '@/components/toast-provider';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'KARSA — Busana Serat Alami',
    template: '%s | KARSA',
  },
  description:
    'Prototipe e-commerce KARSA: busana linen, katun, dan kanvas yang dijahit oleh penjahit lokal.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        <MotionProvider>
          <SmoothScroll />
          <ToastProvider>
            <AuthProvider>
              <Header />
              <main className="min-h-[60vh]">{children}</main>
            </AuthProvider>
          </ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
