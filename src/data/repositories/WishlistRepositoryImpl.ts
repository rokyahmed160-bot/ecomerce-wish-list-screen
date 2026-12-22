import type {WishlistItem} from '../../domain/entities/WishlistItem';
import type {WishlistRepository} from '../../domain/repositories/WishlistRepository';
import type {WishlistApiDataSource} from '../datasources/WishlistApiDataSource';

export class WishlistRepositoryImpl implements WishlistRepository {
  constructor(private readonly dataSource: WishlistApiDataSource) {}

  getWishlist(): Promise<WishlistItem[]> {
    return this.dataSource.fetchWishlist();
  }

  removeFromWishlist(productId: string): Promise<void> {
    return this.dataSource.deleteWishlistItem(productId);
  }

  async moveToCart(productId: string): Promise<void> {
    await this.dataSource.postMoveToCart(productId);
    await this.dataSource.deleteWishlistItem(productId);
  }
}
