import type { CartItem } from './cartSlice';

export const CART_STORAGE_KEY = 'mini-shop:cart';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Parses persisted data and keeps only valid cart items.
 * Duplicate product IDs are merged to preserve the cart's one-row-per-product invariant.
 */
function normalizeCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const quantitiesByProductId = new Map<number, number>();

  for (const candidate of value) {
    if (!isRecord(candidate)) {
      continue;
    }

    const { productId, quantity } = candidate;

    if (
      typeof productId !== 'number' ||
      !Number.isSafeInteger(productId) ||
      productId < 1 ||
      typeof quantity !== 'number' ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      continue;
    }

    const currentQuantity = quantitiesByProductId.get(productId);

    if (currentQuantity === undefined) {
      quantitiesByProductId.set(productId, quantity);
      continue;
    }

    const combinedQuantity = currentQuantity + quantity;

    if (Number.isSafeInteger(combinedQuantity)) {
      quantitiesByProductId.set(productId, combinedQuantity);
    }
  }

  return Array.from(quantitiesByProductId, ([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

/** Reads and validates the persisted cart. Storage errors fall back to an empty cart. */
export function loadCartItems(): CartItem[] {
  try {
    if (typeof window === 'undefined') {
      return [];
    }

    const serializedCart = window.localStorage.getItem(CART_STORAGE_KEY);

    if (serializedCart === null) {
      return [];
    }

    const parsedCart: unknown = JSON.parse(serializedCart);
    return normalizeCartItems(parsedCart);
  } catch {
    // Invalid JSON or unavailable storage must not prevent the app from starting.
    return [];
  }
}

/** Persists only cart items. A storage failure must not affect the in-memory Redux state. */
export function saveCartItems(items: CartItem[]): void {
  try {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // The cart remains usable in Redux even when persistence is unavailable.
  }
}
