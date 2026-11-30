// Shopping bag state context with localStorage persistence and slide-over drawer.
// Supports adding variants, stock-capped quantity updates, and cross-tab sync.

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

// --- Types & Storage Key ---

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  title: string;
  sku: string;
  attributes: Record<string, string>;
  unitPrice: number;
  quantity: number;
  stock: number;
  imageUrl?: string;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItem, openAfterAdd?: boolean) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = 'shokh_cart_v1';

const CartContext = createContext<CartContextValue | null>(null);

// --- Storage Helpers ---

function readStoredCart(): CartItem[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry) &&
        typeof entry.productId === 'string' &&
        typeof entry.variantId === 'string' &&
        typeof entry.title === 'string' &&
        typeof entry.unitPrice === 'number' &&
        typeof entry.quantity === 'number' &&
        entry.quantity > 0,
    );
  } catch {
    return [];
  }
}

function writeStoredCart(items: CartItem[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

// --- Provider ---

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    setItems(readStoredCart());
    setIsHydrated(true);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setItems(readStoredCart());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (isHydrated) {
      writeStoredCart(items);
    }
  }, [items, isHydrated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((incoming: CartItem, openAfterAdd = true) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.variantId === incoming.variantId,
      );
      if (existingIndex === -1) {
        const clampedQty = Math.max(
          1,
          Math.min(incoming.quantity, Math.max(1, incoming.stock)),
        );
        return [...prev, { ...incoming, quantity: clampedQty }];
      }

      return prev.map((item, idx) => {
        if (idx !== existingIndex) {
          return item;
        }
        const maxStock = Math.max(1, incoming.stock || item.stock);
        const nextQty = Math.min(item.quantity + incoming.quantity, maxStock);
        return {
          ...item,
          unitPrice: incoming.unitPrice,
          stock: incoming.stock,
          imageUrl: incoming.imageUrl ?? item.imageUrl,
          quantity: nextQty,
        };
      });
    });

    if (openAfterAdd) {
      setIsDrawerOpen(true);
    }
  }, []);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.variantId !== variantId));
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.variantId !== variantId) {
          return item;
        }
        const maxStock = Math.max(1, item.stock);
        return {
          ...item,
          quantity: Math.min(quantity, maxStock),
        };
      }),
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  );

  const value: CartContextValue = {
    items,
    itemCount,
    subtotal,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// --- Hook ---

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
