export interface WishlistItem {
  id: string;
  productId: string;
  title: string;
  price: number;
  oldPrice?: number;
  currency: string;
  colorLabel: string;
  colorDotUrl: string;
  imageUrl: string;
  imageClassName?: string;
  inStock: boolean;
  addedAt: string;
}
