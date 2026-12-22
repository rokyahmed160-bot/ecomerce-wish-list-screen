import React, {useState} from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {WishlistItem} from '../../domain/entities/WishlistItem';
import type {WishlistRepository} from '../../domain/repositories/WishlistRepository';
import type {
  DataSourceMode,
  SimulatedError,
  WishlistApiConfig,
} from '../../data/datasources/WishlistApiDataSource';
import {useWishlist} from '../hooks/useWishlist';
import {Colors} from '../theme/colors';
import {ApiSettingsModal} from './ApiSettingsModal';
import {
  CartIcon,
  NavCategoryIcon,
  NavHeartIcon,
  NavHomeIcon,
  NavUserIcon,
  RouteLogoIcon,
  SearchIcon,
} from './icons';
import {SkeletonCard} from './SkeletonCard';
import {WishlistCard} from './WishlistCard';

interface WishlistScreenProps {
  repository: WishlistRepository;
  apiConfig: WishlistApiConfig;
  onApplyApiConfig: (next: WishlistApiConfig) => void;
  onRestoreDemoItem?: (item: WishlistItem, index: number) => void;
}

type NavTab = 'home' | 'categories' | 'wishlist' | 'account';

const NAV_TABS: Array<{id: NavTab; label: string}> = [
  {id: 'home', label: 'Home'},
  {id: 'categories', label: 'Categories'},
  {id: 'wishlist', label: 'Wishlist'},
  {id: 'account', label: 'Account'},
];

const Separator = () => <View style={styles.listSeparator} />;

export const WishlistScreen: React.FC<WishlistScreenProps> = ({
  repository,
  apiConfig,
  onApplyApiConfig,
  onRestoreDemoItem,
}) => {
  const insets = useSafeAreaInsets();
  const {
    items,
    filteredItems,
    isLoading,
    isRefreshing,
    error,
    busyIds,
    addedIds,
    searchQuery,
    cartCount,
    toast,
    setSearchQuery,
    reload,
    refresh,
    removeItem,
    undoRemove,
    moveToCart,
    dismissToast,
  } = useWishlist(repository, onRestoreDemoItem);

  const [activeTab, setActiveTab] = useState<NavTab>('wishlist');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftMode, setDraftMode] = useState<DataSourceMode>(apiConfig.mode);
  const [draftToken, setDraftToken] = useState<string>(apiConfig.token ?? '');
  const [draftError, setDraftError] = useState<SimulatedError>(
    apiConfig.simulatedError ?? 'NONE',
  );

  const openSettings = () => {
    setDraftMode(apiConfig.mode);
    setDraftToken(apiConfig.token ?? '');
    setDraftError(apiConfig.simulatedError ?? 'NONE');
    setSettingsOpen(true);
  };

  const applySettings = () => {
    onApplyApiConfig({
      mode: draftMode,
      baseUrl: apiConfig.baseUrl,
      token: draftToken.trim(),
      simulatedError: draftMode === 'demo' ? draftError : 'NONE',
    });
    setSettingsOpen(false);
  };

  const modeBadgeLabel =
    apiConfig.mode === 'live'
      ? 'Live API'
      : apiConfig.simulatedError && apiConfig.simulatedError !== 'NONE'
        ? 'Demo · Error'
        : 'Demo API';

  const isLive = apiConfig.mode === 'live';

  const renderNavIcon = (tab: NavTab, active: boolean) => {
    const color = active ? Colors.main : Colors.white;
    switch (tab) {
      case 'home':
        return <NavHomeIcon size={24} color={color} />;
      case 'categories':
        return <NavCategoryIcon size={24} color={color} />;
      case 'wishlist':
        return <NavHeartIcon size={24} color={color} />;
      case 'account':
        return <NavUserIcon size={24} color={color} />;
    }
  };

  const toastBg =
    toast?.tone === 'success'
      ? Colors.success
      : toast?.tone === 'error'
        ? Colors.error
        : Colors.toastInfo;

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <RouteLogoIcon width={66} height={23} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Configure API mode or simulate errors"
            onPress={openSettings}
            style={[styles.modePill, isLive && styles.modePillLive]}>
            <View
              style={[
                styles.modeDot,
                {backgroundColor: isLive ? Colors.success : Colors.main},
              ]}
            />
            <Text
              style={[
                styles.modePillText,
                isLive && styles.modePillTextLive,
              ]}>
              {modeBadgeLabel}
            </Text>
          </Pressable>
        </View>

        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <SearchIcon size={22} color={Colors.main} />
            <TextInput
              style={styles.searchInput}
              placeholder="what do you search for?"
              placeholderTextColor={Colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
              autoCorrect={false}
              clearButtonMode="while-editing"
              accessibilityLabel="Search wishlist"
            />
            {searchQuery.length > 0 && Platform.OS === 'android' && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                onPress={() => setSearchQuery('')}
                hitSlop={8}>
                <Text style={styles.clearIcon}>×</Text>
              </Pressable>
            )}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Shopping cart with ${cartCount} items`}
            style={styles.cartBtn}>
            <CartIcon size={24} color={Colors.main} />
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      <View style={styles.content}>
        {isLoading ? (
          <View style={styles.skeletonList} accessibilityLabel="Loading wishlist">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </View>
        ) : error ? (
          <View style={styles.errorPanel} accessibilityRole="alert">
            <View style={styles.errorBadge}>
              <Text style={styles.errorBadgeText}>
                {error.code}
                {error.statusCode ? ` · HTTP ${error.statusCode}` : ''}
              </Text>
            </View>
            <Text style={styles.errorTitle}>Could not load wishlist</Text>
            <Text style={styles.errorMessage}>{error.message}</Text>
            <View style={styles.errorActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => void reload()}
                style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>Try Again</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={openSettings}
                style={styles.secondaryBtn}>
                <Text style={styles.secondaryBtnText}>API Settings</Text>
              </Pressable>
            </View>
          </View>
        ) : items.length === 0 ? (
          <View style={styles.emptyPanel}>
            <Text style={styles.emptyTitle}>
              Your wishlist is currently empty.
            </Text>
            <Text style={styles.emptySub}>
              Save products you love to see them here.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onApplyApiConfig({...apiConfig});
              }}
              style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Reload Items</Text>
            </Pressable>
          </View>
        ) : filteredItems.length === 0 ? (
          <View style={styles.emptyPanel}>
            <Text style={styles.emptyTitle}>No matching products</Text>
            <Text style={styles.emptySub}>
              Try searching with a different keyword.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSearchQuery('')}
              style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Clear search</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={filteredItems}
            keyExtractor={item => item.id}
            ItemSeparatorComponent={Separator}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={() => void refresh()}
                tintColor={Colors.main}
                colors={[Colors.main]}
              />
            }
            renderItem={({item}) => (
              <WishlistCard
                item={item}
                isBusy={busyIds.has(item.productId)}
                isAdded={addedIds.has(item.productId)}
                onRemove={productId => void removeItem(productId)}
                onMoveToCart={productId => void moveToCart(productId)}
              />
            )}
          />
        )}
      </View>

      {toast && (
        <View
          accessibilityLiveRegion="polite"
          style={[
            styles.toast,
            {
              backgroundColor: toastBg,
              bottom: 70 + insets.bottom,
            },
          ]}>
          <Text style={styles.toastText} numberOfLines={2}>
            {toast.message}
          </Text>
          {toast.undoItem && (
            <Pressable
              accessibilityRole="button"
              onPress={undoRemove}
              style={styles.toastUndoBtn}>
              <Text style={styles.toastUndoText}>Undo</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close notification"
            hitSlop={8}
            onPress={dismissToast}>
            <Text style={styles.toastCloseText}>×</Text>
          </Pressable>
        </View>
      )}

      <View
        style={[
          styles.bottomNav,
          {paddingBottom: insets.bottom, height: 56 + insets.bottom},
        ]}>
        {NAV_TABS.map(tab => {
          const active = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{selected: active}}
              onPress={() => setActiveTab(tab.id)}
              style={[styles.navItem, active && styles.navItemActive]}>
              {renderNavIcon(tab.id, active)}
            </Pressable>
          );
        })}
      </View>

      <ApiSettingsModal
        visible={settingsOpen}
        draftMode={draftMode}
        draftToken={draftToken}
        draftError={draftError}
        onChangeMode={setDraftMode}
        onChangeToken={setDraftToken}
        onChangeError={setDraftError}
        onClose={() => setSettingsOpen(false)}
        onApply={applySettings}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: Colors.white,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 26,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.pillDemoBorder,
    backgroundColor: Colors.pillDemoBg,
  },
  modePillLive: {
    backgroundColor: Colors.pillLiveBg,
    borderColor: Colors.pillLiveBorder,
  },
  modeDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  modePillText: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.main,
  },
  modePillTextLive: {
    color: Colors.success,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  searchBox: {
    flex: 1,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: Colors.main,
    borderRadius: 25,
    backgroundColor: Colors.white,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '300',
    color: Colors.text,
    paddingVertical: 0,
  },
  clearIcon: {
    fontSize: 20,
    color: Colors.textMuted,
    paddingHorizontal: 4,
  },
  cartBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 999,
    backgroundColor: Colors.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  skeletonList: {
    gap: 24,
  },
  listContent: {
    paddingBottom: 92,
  },
  listSeparator: {
    height: 24,
  },
  errorPanel: {
    marginTop: 28,
    paddingVertical: 24,
    paddingHorizontal: 18,
    borderRadius: 15,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
    alignItems: 'center',
  },
  errorBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: Colors.errorBadgeBg,
    marginBottom: 10,
  },
  errorBadgeText: {
    color: Colors.errorDark,
    fontSize: 11,
    fontWeight: '600',
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.errorTitle,
    marginBottom: 6,
  },
  errorMessage: {
    fontSize: 13,
    lineHeight: 19,
    color: Colors.errorDark,
    textAlign: 'center',
    marginBottom: 18,
  },
  errorActions: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  primaryBtn: {
    height: 36,
    paddingHorizontal: 22,
    borderRadius: 15,
    backgroundColor: Colors.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
  secondaryBtn: {
    height: 36,
    paddingHorizontal: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: Colors.main,
    fontSize: 13,
    fontWeight: '500',
  },
  emptyPanel: {
    marginTop: 40,
    paddingVertical: 36,
    paddingHorizontal: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.surfaceEmpty,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 18,
    textAlign: 'center',
  },
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: {width: 0, height: 10},
        shadowOpacity: 0.2,
        shadowRadius: 14,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  toastText: {
    flex: 1,
    color: Colors.white,
    fontSize: 13,
    fontWeight: '500',
  },
  toastUndoBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  toastUndoText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  toastCloseText: {
    color: Colors.white,
    fontSize: 19,
    lineHeight: 20,
    paddingHorizontal: 4,
  },
  bottomNav: {
    backgroundColor: Colors.main,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navItem: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navItemActive: {
    backgroundColor: Colors.white,
  },
});
