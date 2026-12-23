"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  variantId: string;
  productSlug: string;
  productName: string;
  finishLabel: string;
  priceCents: number;
  stock: number;
  quantity: number;
  illustrationSvg: string;
};

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotalCents: number;
  hydrated: boolean;
  addItem: (item: CartItem) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  updateStock: (variantId: string, stock: number) => void;
  removeItem: (variantId: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "atelier-lumen-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);

function readStoredItems(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) as CartItem[] : [];
  } catch {
    return [];
  }
}

function persistItems(next: CartItem[]): void {
  if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      // The localStorage read is an external-store hydration step; it intentionally happens once.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setItems(JSON.parse(saved) as CartItem[]);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [hydrated, items]);

  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotalCents: items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
    hydrated,
    addItem(item) {
      if (item.stock < 1) return;
      const currentItems = hydrated ? items : readStoredItems();
      const next = (() => {
        const existing = currentItems.find((entry) => entry.variantId === item.variantId);
        if (!existing) return [...currentItems, { ...item, quantity: Math.min(item.quantity, item.stock) }];
        return currentItems.map((entry) => entry.variantId === item.variantId ? { ...entry, stock: item.stock, quantity: Math.min(entry.quantity + item.quantity, item.stock) } : entry);
      })();
      setItems(next);
      persistItems(next);
    },
    updateQuantity(variantId, quantity) {
      const next = items.map((item) => item.variantId === variantId ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) } : item);
      setItems(next);
      persistItems(next);
    },
    updateStock(variantId, stock) {
      const next = items.map((item) => item.variantId === variantId ? { ...item, stock, quantity: Math.min(item.quantity, Math.max(stock, 1)) } : item);
      setItems(next);
      persistItems(next);
    },
    removeItem(variantId) {
      const next = items.filter((item) => item.variantId !== variantId);
      setItems(next);
      persistItems(next);
    },
    clear() {
      setItems([]);
      persistItems([]);
    },
  }), [hydrated, items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart debe usarse dentro de CartProvider");
  return value;
}
