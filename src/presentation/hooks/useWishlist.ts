import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {WishlistItem} from '../../domain/entities/WishlistItem';
import type {WishlistRepository} from '../../domain/repositories/WishlistRepository';
import {AppError} from '../../domain/errors/AppError';

export interface WishlistToast {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'error';
  undoItem?: {item: WishlistItem; index: number};
}

export function useWishlist(
  repository: WishlistRepository,
  onRestoreItem?: (item: WishlistItem, index: number) => void,
) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<AppError | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cartCount, setCartCount] = useState<number>(0);
  const [toast, setToast] = useState<WishlistToast | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const mountedRef = useRef(true);

  const clearToastTimer = useCallback(() => {
    if (toastTimerRef.current !== null) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback(
    (
      message: string,
      tone: WishlistToast['tone'],
      undoItem?: {item: WishlistItem; index: number},
    ) => {
      clearToastTimer();
      setToast({id: Date.now(), message, tone, undoItem});
      toastTimerRef.current = setTimeout(() => {
        if (mountedRef.current) {
          setToast(null);
        }
        toastTimerRef.current = null;
      }, 3200);
    },
    [clearToastTimer],
  );

  const dismissToast = useCallback(() => {
    clearToastTimer();
    setToast(null);
  }, [clearToastTimer]);

  const loadWishlist = useCallback(
    async (refresh = false) => {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);
      try {
        const data = await repository.getWishlist();
        if (mountedRef.current) {
          setItems(data);
        }
      } catch (err) {
        if (mountedRef.current) {
          setError(
            err instanceof AppError
              ? err
              : new AppError('Failed to load wishlist.', 'UNKNOWN'),
          );
        }
      } finally {
        if (mountedRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [repository],
  );

  useEffect(() => {
    mountedRef.current = true;
    void loadWishlist(false);
    return () => {
      mountedRef.current = false;
      clearToastTimer();
      addedTimersRef.current.forEach(timer => clearTimeout(timer));
      addedTimersRef.current = [];
    };
  }, [loadWishlist, clearToastTimer]);

  const setItemBusy = (productId: string, busy: boolean) => {
    setBusyIds(prev => {
      const next = new Set(prev);
      if (busy) {
        next.add(productId);
      } else {
        next.delete(productId);
      }
      return next;
    });
  };

  const removeItem = async (productId: string) => {
    const index = items.findIndex(item => item.productId === productId);
    const removedItem = index >= 0 ? items[index] : undefined;
    if (!removedItem) {
      return;
    }

    const previous = items;
    setItemBusy(productId, true);
    setItems(prev => prev.filter(item => item.productId !== productId));

    try {
      await repository.removeFromWishlist(productId);
      if (mountedRef.current) {
        showToast(`Removed ${removedItem.title}`, 'info', {
          item: removedItem,
          index,
        });
      }
    } catch (err) {
      if (mountedRef.current) {
        setItems(previous);
        const appErr =
          err instanceof AppError
            ? err
            : new AppError('Could not remove item.', 'UNKNOWN');
        showToast(appErr.message, 'error');
      }
    } finally {
      if (mountedRef.current) {
        setItemBusy(productId, false);
      }
    }
  };

  const undoRemove = () => {
    if (!toast?.undoItem) {
      return;
    }
    const {item, index} = toast.undoItem;
    onRestoreItem?.(item, index);
    setItems(prev => {
      if (prev.some(entry => entry.productId === item.productId)) {
        return prev;
      }
      const copy = [...prev];
      copy.splice(Math.min(index, copy.length), 0, item);
      return copy;
    });
    dismissToast();
  };

  const moveToCart = async (productId: string) => {
    const target = items.find(item => item.productId === productId);
    if (!target) {
      return;
    }

    setItemBusy(productId, true);
    try {
      await repository.moveToCart(productId);
      if (!mountedRef.current) {
        return;
      }
      setCartCount(prev => prev + 1);
      setAddedIds(prev => {
        const next = new Set(prev);
        next.add(productId);
        return next;
      });
      showToast(`${target.title} added to cart`, 'success');

      const timer = setTimeout(() => {
        if (!mountedRef.current) {
          return;
        }
        setAddedIds(prev => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
        setItems(prev => prev.filter(item => item.productId !== productId));
      }, 900);
      addedTimersRef.current.push(timer);
    } catch (err) {
      if (mountedRef.current) {
        const appErr =
          err instanceof AppError
            ? err
            : new AppError('Could not move item to cart.', 'UNKNOWN');
        showToast(appErr.message, 'error');
      }
    } finally {
      if (mountedRef.current) {
        setItemBusy(productId, false);
      }
    }
  };

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return items;
    }
    return items.filter(
      item =>
        item.title.toLowerCase().includes(query) ||
        item.colorLabel.toLowerCase().includes(query),
    );
  }, [items, searchQuery]);

  return {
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
    reload: () => loadWishlist(false),
    refresh: () => loadWishlist(true),
    removeItem,
    undoRemove,
    moveToCart,
    dismissToast,
  };
}
