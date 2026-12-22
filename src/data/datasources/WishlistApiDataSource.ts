import { WishlistItem } from '../../domain/entities/WishlistItem';
import { AppError } from '../../domain/errors/AppError';
import nikeAirJordonImg from '../../assets/nike-air-jordon.png';
import tallCottonDressImg from '../../assets/tall-cotton-dress.png';
import guessWatchImg from '../../assets/guess-watch.png';
import dotBlackSvg from '../../assets/dot-black.svg';
import dotOrangeSvg from '../../assets/dot-orange.svg';
import dotGoldSvg from '../../assets/dot-gold.svg';

export type DataSourceMode = 'demo' | 'live';
export type SimulatedError =
  | 'NONE'
  | 'SERVER_ERROR'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'NETWORK_ERROR'
  | 'ROLLBACK_ON_DELETE';

export interface WishlistApiConfig {
  mode: DataSourceMode;
  baseUrl?: string;
  token?: string;
  simulatedError?: SimulatedError;
}

interface RouteProductDto {
  _id?: string;
  id?: string;
  title?: string;
  imageCover?: string;
  price?: number;
  priceAfterDiscount?: number;
  quantity?: number;
}

interface RouteWishlistResponse {
  status: string;
  count?: number;
  data?: RouteProductDto[];
}

const DEFAULT_ROUTE_API_BASE = 'https://ecommerce.routemisr.com/api/v1';
const REQUEST_TIMEOUT_MS = 10_000;

export const INITIAL_DEMO_ITEMS: WishlistItem[] = [
  {
    id: 'wish-1',
    productId: 'prod-nike-air-jordon',
    title: 'Nike Air Jordon',
    price: 1200,
    oldPrice: 1500,
    currency: 'EGP',
    colorLabel: 'Black color',
    colorDotUrl: dotBlackSvg,
    imageUrl: nikeAirJordonImg,
    imageClassName: 'product-image--cover',
    inStock: true,
    addedAt: '2026-12-22T20:00:00Z',
  },
  {
    id: 'wish-2',
    productId: 'prod-tall-cotton-dress',
    title: 'Tall Cotton Dress',
    price: 600,
    oldPrice: 750,
    currency: 'EGP',
    colorLabel: 'Orange color',
    colorDotUrl: dotOrangeSvg,
    imageUrl: tallCottonDressImg,
    imageClassName: 'product-image--dress',
    inStock: true,
    addedAt: '2026-12-22T20:05:00Z',
  },
  {
    id: 'wish-3',
    productId: 'prod-guess-womens',
    title: 'GUESS Women’s',
    price: 1200,
    oldPrice: 1500,
    currency: 'EGP',
    colorLabel: 'Gold Watch',
    colorDotUrl: dotGoldSvg,
    imageUrl: guessWatchImg,
    imageClassName: 'product-image--watch',
    inStock: true,
    addedAt: '2026-12-22T20:10:00Z',
  },
];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function buildSimulatedError(kind: SimulatedError): AppError | null {
  switch (kind) {
    case 'SERVER_ERROR':
      return new AppError(
        'The server encountered an internal error. Please try again shortly.',
        'SERVER_ERROR',
        500
      );
    case 'UNAUTHORIZED':
      return new AppError(
        'Session expired or token missing. Please sign in to access your wishlist.',
        'UNAUTHORIZED',
        401
      );
    case 'NOT_FOUND':
      return new AppError('Wishlist endpoint could not be found.', 'NOT_FOUND', 404);
    case 'NETWORK_ERROR':
      return new AppError(
        'Network error. Check your internet connection and try again.',
        'NETWORK_ERROR'
      );
    default:
      return null;
  }
}

function mapRouteDtoToItem(dto: RouteProductDto, index: number): WishlistItem {
  const productId = dto._id || dto.id;
  if (!productId || typeof dto.price !== 'number') {
    throw new AppError(
      'Received malformed product data from API.',
      'VALIDATION_ERROR'
    );
  }

  const hasDiscount =
    typeof dto.priceAfterDiscount === 'number' &&
    dto.priceAfterDiscount > 0 &&
    dto.priceAfterDiscount < dto.price;

  return {
    id: `${productId}-${index}`,
    productId,
    title: dto.title?.trim() || 'Untitled Product',
    price: hasDiscount ? dto.priceAfterDiscount! : dto.price,
    oldPrice: hasDiscount ? dto.price : undefined,
    currency: 'EGP',
    colorLabel: index % 2 === 0 ? 'Standard color' : 'Classic edition',
    colorDotUrl: index % 3 === 0 ? dotBlackSvg : index % 3 === 1 ? dotOrangeSvg : dotGoldSvg,
    imageUrl: dto.imageCover || nikeAirJordonImg,
    imageClassName: 'product-image--cover',
    inStock: (dto.quantity ?? 1) > 0,
    addedAt: new Date().toISOString(),
  };
}

export class WishlistApiDataSource {
  private readonly mode: DataSourceMode;
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly simulatedError: SimulatedError;
  private localItems: WishlistItem[];

  constructor(config: WishlistApiConfig = { mode: 'demo', simulatedError: 'NONE' }) {
    this.mode = config.mode;
    this.baseUrl = (config.baseUrl?.trim() || DEFAULT_ROUTE_API_BASE).replace(/\/+$/, '');
    this.token = config.token?.trim() || '';
    this.simulatedError = config.simulatedError ?? 'NONE';
    this.localItems = INITIAL_DEMO_ITEMS.map((item) => ({ ...item }));
  }

  public get currentMode(): DataSourceMode {
    return this.mode;
  }

  public restoreLocalItem(item: WishlistItem, index: number): void {
    if (this.localItems.some((entry) => entry.productId === item.productId)) {
      return;
    }
    const copy = [...this.localItems];
    copy.splice(Math.min(index, copy.length), 0, item);
    this.localItems = copy;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      let message: string | undefined;
      try {
        const body = (await response.json()) as { message?: string };
        message = body?.message;
      } catch {
        // Non-JSON response
      }
      throw AppError.fromStatusCode(response.status, message);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    try {
      return (await response.json()) as T;
    } catch {
      throw new AppError('Could not parse server JSON response.', 'VALIDATION_ERROR');
    }
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      };
      if (this.token) {
        headers.token = this.token;
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
        signal: controller.signal,
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new AppError('Request timed out. Please try again.', 'TIMEOUT_ERROR');
      }
      throw new AppError(
        'Network error. Check your internet connection.',
        'NETWORK_ERROR'
      );
    } finally {
      window.clearTimeout(timer);
    }
  }

  async fetchWishlist(): Promise<WishlistItem[]> {
    if (this.mode === 'demo') {
      await wait(450);
      const err = buildSimulatedError(this.simulatedError);
      if (err) throw err;
      return this.localItems.map((item) => ({ ...item }));
    }

    const payload = await this.request<RouteWishlistResponse>('/wishlist', {
      method: 'GET',
    });

    if (!Array.isArray(payload?.data)) {
      throw new AppError(
        'Wishlist API response did not contain a valid product list.',
        'VALIDATION_ERROR'
      );
    }

    return payload.data.map(mapRouteDtoToItem);
  }

  async deleteWishlistItem(productId: string): Promise<void> {
    if (this.mode === 'demo') {
      await wait(320);
      if (this.simulatedError === 'ROLLBACK_ON_DELETE') {
        throw new AppError(
          'Server failed to remove item (500). Restored to your wishlist.',
          'SERVER_ERROR',
          500
        );
      }
      this.localItems = this.localItems.filter((item) => item.productId !== productId);
      return;
    }

    await this.request<unknown>(`/wishlist/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
  }

  async postMoveToCart(productId: string): Promise<void> {
    if (this.mode === 'demo') {
      await wait(380);
      return;
    }

    await this.request<unknown>('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    });
  }
}
