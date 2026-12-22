import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';

const selectCartItems = (state: RootState) => state.cart.items;
const selectProducts = (state: RootState) => state.products.items;

/** Returns cart product IDs for rendering the list of cart rows. */
export const selectCartProductIds = createSelector([selectCartItems], (items) =>
  items.map(({ productId }) => productId),
);

/** Returns the quantity of one product, or zero when it is not in the cart. */
export const selectCartQuantityByProductId = (state: RootState, productId: number): number =>
  state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0;

/** Total number of individual units in the cart, not unique product types. */
export const selectCartTotalQuantity = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
);

/**
 * Returns null if any cart item is missing from the loaded product catalogue.
 * A missing product must not be treated as a free product.
 */
export const selectCartTotalPrice = createSelector(
  [selectCartItems, selectProducts],
  (cartItems, products): number | null => {
    let total = 0;

    for (const item of cartItems) {
      const product = products.find(({ id }) => id === item.productId);

      if (!product) {
        return null;
      }

      total += product.price * item.quantity;
    }

    return total;
  },
);
