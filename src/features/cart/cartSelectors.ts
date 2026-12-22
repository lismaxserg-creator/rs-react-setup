import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';

const selectCartItems = (state: RootState) => state.cart.items;
const selectProducts = (state: RootState) => state.products.items;

/**
 * Returns the quantity of a specific product in the cart.
 */
export const selectCartQuantityByProductId = (state: RootState, productId: number): number =>
  state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0;

/**
 * Total number of individual units in the cart.
 */
export const selectCartTotalQuantity = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
);

/**
 * Returns null if any cart item is missing from the catalogue.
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
