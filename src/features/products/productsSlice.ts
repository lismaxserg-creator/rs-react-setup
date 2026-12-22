import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { getProducts } from './productsApi';
import type { Product, ProductsState } from './products.types';

const initialState = {
  items: [],
  status: 'idle',
  error: null,
} satisfies ProductsState as ProductsState;

export const fetchProducts = createAsyncThunk<Product[], void, { state: RootState }>(
  'products/fetchProducts',
  (_, { signal }) => getProducts(signal),
  {
    // Fetch once, skip concurrent requests, and allow retry after a failure.
    condition: (_arg, { getState }) => {
      const { status } = getState().products;
      return status === 'idle' || status === 'failed';
    },
  },
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state): ProductsState => ({
        ...state,
        status: 'loading',
        error: null,
      }))
      .addCase(fetchProducts.fulfilled, (_state, action): ProductsState => ({
        items: action.payload,
        status: 'succeeded',
        error: null,
      }))
      .addCase(fetchProducts.rejected, (state, action): ProductsState => ({
        items: state.items,
        status: 'failed',
        error: action.error.message ?? 'Unable to load products.',
      }));
  },
});

export default productsSlice.reducer;
