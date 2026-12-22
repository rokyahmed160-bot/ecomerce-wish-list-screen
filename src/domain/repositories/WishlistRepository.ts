import type {WishlistItem} from '../entities/WishlistItem';

export interface WishlistRepository {
  getWishlist(): Promise<WishlistItem[]>;
  removeFromWishlist(productId: string): Promise<void>;
  moveToCart(productId: string): Promise<void>;
}
