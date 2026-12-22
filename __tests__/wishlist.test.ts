import {AppError} from '../src/domain/errors/AppError';
import {
  INITIAL_DEMO_ITEMS,
  WishlistApiDataSource,
} from '../src/data/datasources/WishlistApiDataSource';
import {WishlistRepositoryImpl} from '../src/data/repositories/WishlistRepositoryImpl';
import {formatPrice} from '../src/presentation/utils/formatPrice';

describe('formatPrice', () => {
  it('formats EGP currency amounts with thousands separators', () => {
    expect(formatPrice(1200, 'EGP')).toBe('EGP 1,200');
    expect(formatPrice(600, 'EGP')).toBe('EGP 600');
  });
});

describe('AppError.fromStatusCode', () => {
  it('maps HTTP status codes to typed error codes', () => {
    expect(AppError.fromStatusCode(401).code).toBe('UNAUTHORIZED');
    expect(AppError.fromStatusCode(403).code).toBe('UNAUTHORIZED');
    expect(AppError.fromStatusCode(404).code).toBe('NOT_FOUND');
    expect(AppError.fromStatusCode(422).code).toBe('VALIDATION_ERROR');
    expect(AppError.fromStatusCode(500).code).toBe('SERVER_ERROR');
  });
});

describe('WishlistApiDataSource (demo mode)', () => {
  it('loads demo wishlist items', async () => {
    const ds = new WishlistApiDataSource({mode: 'demo', simulatedError: 'NONE'});
    const items = await ds.fetchWishlist();
    expect(items).toHaveLength(INITIAL_DEMO_ITEMS.length);
    expect(items[0]?.title).toBe('Nike Air Jordon');
  });

  it('throws typed simulated SERVER_ERROR', async () => {
    const ds = new WishlistApiDataSource({
      mode: 'demo',
      simulatedError: 'SERVER_ERROR',
    });
    await expect(ds.fetchWishlist()).rejects.toMatchObject({
      code: 'SERVER_ERROR',
      statusCode: 500,
    });
  });

  it('removes and restores a local item in demo mode', async () => {
    const ds = new WishlistApiDataSource({mode: 'demo', simulatedError: 'NONE'});
    const repo = new WishlistRepositoryImpl(ds);
    const initial = await repo.getWishlist();
    const target = initial[1]!;

    await repo.removeFromWishlist(target.productId);
    const afterRemove = await repo.getWishlist();
    expect(afterRemove).toHaveLength(initial.length - 1);

    ds.restoreLocalItem(target, 1);
    const afterRestore = await repo.getWishlist();
    expect(afterRestore[1]?.productId).toBe(target.productId);
  });

  it('throws SERVER_ERROR when ROLLBACK_ON_DELETE is enabled', async () => {
    const ds = new WishlistApiDataSource({
      mode: 'demo',
      simulatedError: 'ROLLBACK_ON_DELETE',
    });
    await expect(ds.deleteWishlistItem('prod-nike-air-jordon')).rejects.toMatchObject({
      code: 'SERVER_ERROR',
      statusCode: 500,
    });
  });
});
