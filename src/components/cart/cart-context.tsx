"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  MIX_SKU,
  mixParts,
  type SkuColor,
  type SkuPlatform,
  type SkuShape,
} from "@/lib/catalog";
import { MEDIA } from "@/lib/media";
import { calculateCartSummary } from "@/lib/pricing";

export interface CartItem {
  id: string;
  skuId: string;
  platform: SkuPlatform;
  shape: SkuShape;
  color: SkuColor;
  title: { ru: string; ro: string; en: string };
  imageSrc: string;
  quantity: number;
}

const STORAGE_KEY = "scantap_cart_v1";
const EMPTY_CART: CartItem[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: CartItem[] = EMPTY_CART;

function withId<
  T extends Pick<CartItem, "skuId" | "platform" | "shape" | "color">,
>(item: T) {
  return {
    ...item,
    id: [item.skuId, item.platform, item.shape, item.color].join(":"),
  };
}

function readCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_CART;
      return EMPTY_CART;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedParsed = Array.isArray(parsed)
      ? (parsed as CartItem[]).flatMap((item): CartItem[] => {
          if (item.skuId === MIX_SKU) return mixParts(item.quantity).map(withId);
          if (
            item.platform === "tripadvisor" &&
            item.shape === "round" &&
            item.color === "white"
          ) {
            return [
              { ...item, imageSrc: MEDIA.productTripadvisorWhiteRound.src },
            ];
          }
          return [item];
        })
      : EMPTY_CART;
    return cachedParsed;
  } catch {
    cachedParsed = EMPTY_CART;
    return EMPTY_CART;
  }
}

function writeCartSnapshot(next: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedParsed = next;
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((cb) => cb());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

type CartProduct = Omit<CartItem, "id" | "quantity">;

interface CartContextValue {
  items: CartItem[];
  ready: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    item: CartProduct | { skuId: typeof MIX_SKU; platform: "mix" },
    qty?: number,
    openAfter?: boolean,
  ) => void;
  updateQuantity: (id: string, qty: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  summary: ReturnType<typeof calculateCartSummary>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore<CartItem[] | null>(
    subscribe,
    readCartSnapshot,
    () => null,
  );
  const items = snapshot ?? EMPTY_CART;
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const summary = useMemo(() => calculateCartSummary(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready: snapshot !== null,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addItem: (payload, qty = 1, openAfter = true) => {
        const cleanQty = Math.max(1, Math.min(500, Math.floor(qty)));
        const additions =
          payload.platform === "mix"
            ? mixParts(cleanQty)
            : [{ ...payload, quantity: cleanQty }];
        const next = [...readCartSnapshot()];
        for (const line of additions.map(withId)) {
          const index = next.findIndex((i) => i.id === line.id);
          if (index === -1) next.push(line);
          else
            next[index] = {
              ...line,
              quantity: Math.min(500, next[index].quantity + line.quantity),
            };
        }
        writeCartSnapshot(next);
        if (openAfter) setIsDrawerOpen(true);
      },
      updateQuantity: (id, qty) => {
        const cleanQty = Math.floor(qty);
        const current = readCartSnapshot();
        if (cleanQty <= 0) {
          writeCartSnapshot(current.filter((i) => i.id !== id));
          return;
        }
        writeCartSnapshot(
          current.map((i) =>
            i.id === id ? { ...i, quantity: Math.min(500, cleanQty) } : i,
          ),
        );
      },
      removeItem: (id) => {
        const current = readCartSnapshot();
        writeCartSnapshot(current.filter((i) => i.id !== id));
      },
      clearCart: () => {
        writeCartSnapshot(EMPTY_CART);
      },
      summary,
    }),
    [items, snapshot, isDrawerOpen, summary],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
