import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WishlistItem } from '../../domain/entities/WishlistItem';
import { WishlistRepository } from '../../domain/repositories/WishlistRepository';
import { AppError } from '../../domain/errors/AppError';

export interface WishlistToast {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'error';
  undoItem?: { item: WishlistItem; index: number };
}

export function useWishlist(
  repository: WishlistRepository,
  onRestoreItem?: (item: WishlistItem, index: number) => void
) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<AppError | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cartCount, setCartCount] = useState<number>(0);
  const [toast, setToast] = useState<WishlistToast | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (
      message: string,
      tone: WishlistToast['tone'],
      undoItem?: { item: WishlistItem; index: number }
    ) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone, undoItem });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const loadWishlist = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await repository.getWishlist();
      setItems(data);
    } catch (err) {
      setError(
        err instanceof AppError
          ? err
          : new AppError('Failed to load wishlist.', 'UNKNOWN')
      );
    } finally {
      setIsLoading(false);
    }
  }, [repository]);

  useEffect(() => {
    void loadWishlist();
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [loadWishlist]);

  const setItemBusy = (productId: string, busy: boolean) => {
    setBusyIds((prev) => {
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
    const index = items.findIndex((item) => item.productId === productId);
    const removedItem = index >= 0 ? items[index] : undefined;
    if (!removedItem) return;

    const previous = items;
    setItemBusy(productId, true);
    setItems((prev) => prev.filter((item) => item.productId !== productId));

    try {
      await repository.removeFromWishlist(productId);
      showToast(`Removed ${removedItem.title}`, 'info', { item: removedItem, index });
    } catch (err) {
      setItems(previous); // Rollback on failure
      const appErr =
        err instanceof AppError
          ? err
          : new AppError('Could not remove item.', 'UNKNOWN');
      showToast(appErr.message, 'error');
    } finally {
      setItemBusy(productId, false);
    }
  };

  const undoRemove = () => {
    if (!toast?.undoItem) return;
    const { item, index } = toast.undoItem;
    onRestoreItem?.(item, index);
    setItems((prev) => {
      if (prev.some((entry) => entry.productId === item.productId)) return prev;
      const copy = [...prev];
      copy.splice(Math.min(index, copy.length), 0, item);
      return copy;
    });
    dismissToast();
  };

  const moveToCart = async (productId: string) => {
    const target = items.find((item) => item.productId === productId);
    if (!target) return;

    setItemBusy(productId, true);
    try {
      await repository.moveToCart(productId);
      setCartCount((prev) => prev + 1);
      setAddedIds((prev) => {
        const next = new Set(prev);
        next.add(productId);
        return next;
      });
      showToast(`${target.title} added to cart`, 'success');

      window.setTimeout(() => {
        setAddedIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
        setItems((prev) => prev.filter((item) => item.productId !== productId));
      }, 900);
    } catch (err) {
      const appErr =
        err instanceof AppError
          ? err
          : new AppError('Could not move item to cart.', 'UNKNOWN');
      showToast(appErr.message, 'error');
    } finally {
      setItemBusy(productId, false);
    }
  };

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.colorLabel.toLowerCase().includes(query)
    );
  }, [items, searchQuery]);

  return {
    items,
    filteredItems,
    isLoading,
    error,
    busyIds,
    addedIds,
    searchQuery,
    cartCount,
    toast,
    setSearchQuery,
    reload: loadWishlist,
    removeItem,
    undoRemove,
    moveToCart,
    dismissToast,
  };
}
