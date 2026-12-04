import { Footer } from '@/components/footer';
import { WishlistView } from '@/components/wishlist-view';

export const metadata = { title: 'Wishlist' };

export default function WishlistPage() {
  return (
    <>
      <WishlistView />
      <Footer />
    </>
  );
}
