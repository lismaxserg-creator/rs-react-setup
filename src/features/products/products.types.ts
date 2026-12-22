/** Fields currently needed by the Mini-shop UI. */
export interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
}

export type ProductsState =
  | { status: 'idle'; items: Product[]; error: null }
  | { status: 'loading'; items: Product[]; error: null }
  | { status: 'succeeded'; items: Product[]; error: null }
  | { status: 'failed'; items: Product[]; error: string };
