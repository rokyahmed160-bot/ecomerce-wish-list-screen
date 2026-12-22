import React from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type {WishlistItem} from '../../domain/entities/WishlistItem';
import {Colors} from '../theme/colors';
import {formatPrice} from '../utils/formatPrice';
import {FilledHeartIcon} from './icons';

interface WishlistCardProps {
  item: WishlistItem;
  isBusy: boolean;
  isAdded: boolean;
  onRemove: (productId: string) => void;
  onMoveToCart: (productId: string) => void;
}

export const WishlistCard: React.FC<WishlistCardProps> = ({
  item,
  isBusy,
  isAdded,
  onRemove,
  onMoveToCart,
}) => {
  const {width} = useWindowDimensions();
  const isCompact = width <= 380;
  const thumbWidth = isCompact ? 100 : 120;

  const imageStyle =
    item.imageVariant === 'dress'
      ? styles.dressImage
      : item.imageVariant === 'watch'
        ? styles.watchImage
        : styles.coverImage;

  return (
    <View style={styles.card}>
      <View style={[styles.thumb, {width: thumbWidth}]}>
        <Image
          source={item.imageSource}
          style={imageStyle}
          resizeMode="cover"
          accessibilityLabel={item.title}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text
            style={[styles.title, isCompact && styles.titleCompact]}
            numberOfLines={1}
            ellipsizeMode="tail">
            {item.title}
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.title} from wishlist`}
            disabled={isBusy}
            hitSlop={8}
            onPress={() => onRemove(item.productId)}
            style={({pressed}) => [
              styles.heartBtn,
              pressed && styles.heartPressed,
              isBusy && styles.disabled,
            ]}>
            <FilledHeartIcon size={20} color={Colors.main} />
          </Pressable>
        </View>

        <View style={styles.colorRow}>
          <View style={[styles.colorDot, {backgroundColor: item.colorDotHex}]} />
          <Text style={styles.colorLabel} numberOfLines={1}>
            {item.colorLabel}
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.priceRow}>
            <Text
              style={[
                styles.priceCurrent,
                isCompact && styles.priceCurrentCompact,
              ]}
              numberOfLines={1}>
              {formatPrice(item.price, item.currency)}
            </Text>
            {item.oldPrice !== undefined && item.oldPrice > item.price && (
              <Text style={styles.priceOld} numberOfLines={1}>
                {formatPrice(item.oldPrice, item.currency)}
              </Text>
            )}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Add ${item.title} to cart`}
            disabled={!item.inStock || isBusy}
            onPress={() => onMoveToCart(item.productId)}
            style={({pressed}) => [
              styles.addBtn,
              isCompact && styles.addBtnCompact,
              isAdded && styles.addBtnAdded,
              pressed && !isBusy && styles.addBtnPressed,
              (!item.inStock || isBusy) && !isAdded && styles.addBtnDisabled,
            ]}>
            {isBusy ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Text
                style={[styles.addBtnText, isCompact && styles.addBtnTextCompact]}>
                {isAdded ? 'Added ✓' : 'Add to Cart'}
              </Text>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'stretch',
    minHeight: 113,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 15,
  },
  thumb: {
    height: 113,
    marginTop: -1,
    marginBottom: -1,
    marginLeft: -1,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceLight,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  dressImage: {
    width: '100%',
    height: '128.4%',
    position: 'absolute',
    left: '0.6%',
    top: '-17.8%',
  },
  watchImage: {
    width: '100%',
    height: '141.59%',
    position: 'absolute',
    left: '-0.56%',
    top: '1.24%',
  },
  body: {
    flex: 1,
    minWidth: 0,
    paddingTop: 12,
    paddingBottom: 9,
    paddingLeft: 10,
    paddingRight: 12,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 6,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 21,
    letterSpacing: -0.165,
    color: Colors.text,
  },
  titleCompact: {
    fontSize: 16,
  },
  heartBtn: {
    width: 30,
    height: 30,
    marginTop: -4,
    borderRadius: 15,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.15,
        shadowRadius: 5,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  heartPressed: {
    transform: [{scale: 0.92}],
  },
  disabled: {
    opacity: 0.55,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  colorLabel: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 18,
    letterSpacing: -0.165,
    color: Colors.text,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 8,
  },
  priceRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    minWidth: 0,
  },
  priceCurrent: {
    fontSize: 17,
    fontWeight: '500',
    lineHeight: 20,
    letterSpacing: -0.165,
    color: Colors.text,
  },
  priceCurrentCompact: {
    fontSize: 15,
  },
  priceOld: {
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
    textDecorationColor: Colors.main,
  },
  addBtn: {
    width: 100,
    height: 36,
    borderRadius: 15,
    backgroundColor: Colors.main,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  addBtnCompact: {
    width: 88,
  },
  addBtnAdded: {
    backgroundColor: Colors.success,
  },
  addBtnPressed: {
    backgroundColor: Colors.mainDark,
    transform: [{scale: 0.97}],
  },
  addBtnDisabled: {
    opacity: 0.55,
  },
  addBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: -0.165,
  },
  addBtnTextCompact: {
    fontSize: 12.5,
  },
});
