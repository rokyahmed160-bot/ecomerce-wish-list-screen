import type {ImageSourcePropType} from 'react-native';

export type ProductImageVariant = 'cover' | 'dress' | 'watch';

export interface WishlistItem {
  id: string;
  productId: string;
  title: string;
  price: number;
  oldPrice?: number;
  currency: string;
  colorLabel: string;
  colorDotHex: string;
  imageSource: ImageSourcePropType;
  imageVariant?: ProductImageVariant;
  inStock: boolean;
  addedAt: string;
}
