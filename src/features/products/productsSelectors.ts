import type { RootState } from '../../app/store';

/** Keeps the products state shape knowledge inside the products feature. */
export const selectProductsState = (state: RootState) => state.products;
