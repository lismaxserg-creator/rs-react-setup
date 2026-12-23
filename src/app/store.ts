import { combineReducers, configureStore } from '@reduxjs/toolkit';
import cartReducer from '../features/cart/cartSlice';
import { loadCartItems, saveCartItems } from '../features/cart/cartStorage';
import productsReducer from '../features/products/productsSlice';

const rootReducer = combineReducers({
  cart: cartReducer,
  products: productsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export interface SetupStoreOptions {
  /** Enables localStorage hydration and persistence. Disabled by default for isolated tests. */
  persistCart?: boolean;
}

/**
 * Creates an isolated Redux store.
 * Tests should call setupStore() for each test instead of sharing the app store.
 */
export const setupStore = (
  preloadedState?: Partial<RootState>,
  { persistCart = false }: SetupStoreOptions = {},
) => {
  const initialState =
    persistCart && preloadedState?.cart === undefined
      ? { ...preloadedState, cart: { items: loadCartItems() } }
      : preloadedState;

  const configuredStore = configureStore({
    reducer: rootReducer,
    preloadedState: initialState,
  });

  if (persistCart) {
    let previousCartItems = configuredStore.getState().cart.items;

    configuredStore.subscribe(() => {
      const currentCartItems = configuredStore.getState().cart.items;

      if (currentCartItems === previousCartItems) {
        return;
      }

      previousCartItems = currentCartItems;
      saveCartItems(currentCartItems);
    });
  }

  return configuredStore;
};

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];

// The app hydrates before the first render; unit tests use non-persistent stores by default.
export const store = setupStore(undefined, { persistCart: true });
