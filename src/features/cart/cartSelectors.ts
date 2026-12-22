import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';

const selectCartItems = (state: RootState) => state.cart.items;
const selectProducts = (state: RootState) => state.products.items;

/**
 * Creates a memoized selector for one product card.
 * Unchanged cart entries keep their references through Immer, so cards for
 * other products can retain the same selected value after a cart update.
 */
export const makeSelectCartItemByProductId = (productId: number) =>
  createSelector([selectCartItems], (items) => items.find((item) => item.productId === productId));

/** Total number of individual units in the cart, not unique product types. */
export const selectCartTotalQuantity = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
);

/** Calculates the cart price from the current product catalogue and quantities. */
export const selectCartTotalPrice = createSelector(
  [selectCartItems, selectProducts],
  (cartItems, products) =>
    cartItems.reduce((total, item) => {
      const product = products.find(({ id }) => id === item.productId);
      return total + (product?.price ?? 0) * item.quantity;
    }, 0),
);
