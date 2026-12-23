# Decision log — Mini-shop (Task 3)

## 2026-12-21 — Plan, state library, router and data source

- **Did:** Student sketched the Mini-shop plan: a Products page (image, title, price, "Add to cart", an item can be added again), a Cart page (list, increase/decrease quantity, remove, total price and count), and a shared header with navigation, the theme switch and a short cart summary. No code yet.
- **Options considered:**
  - State library: Redux Toolkit or Zustand. Criteria: structure vs boilerplate, selective subscriptions, immutability, persistence middleware, testing and resetting the store; the choice pairs with the Task 4 query library (RTK Query / TanStack Query). Reading: `docs/state-management.md` (both paths, "Questions to weigh").
  - Router: React Router, TanStack Router or none. Criteria: what "persists across navigation" needs, setup cost vs what is known from Task 2. Reading: `docs/router.md`.
  - Products: FakeStore API or a local `products.json`. Criteria: loading and error states, test setup.
- **Decision & justification:**
  - Redux Toolkit: "it lets me study the architecture of global state, not just a library API; it suits learning reducers, selectors, middleware and immutable updates; in the next task I can move to RTK Query without changing the ecosystem" (translated).
  - React Router: "there really are several pages with different URLs, the cart must survive moving between them, the header and cart summary stay shared, and Playwright can check real URL transitions" (translated).
  - FakeStore API: "the goal is state management, and async data adds useful cases: loading, error and retry; requests stay separate from the UI" (translated).
  - First take on Context vs store: cart in the store "because different pages use it, it changes often, and different components subscribe to different parts of it"; theme in `ThemeContext` (`theme`, `toggleTheme`) "because it is a cross-cutting UI setting that changes rarely but affects almost the whole app" (translated). Final written rationale (Feature 6) still to come.
- **Concepts explained:** None this step.
- **TODO:** See the next entry.

## 2026-12-21 — Store shape

- **Did:** Student settled where products live, the cart item shape and what is derived. No code yet.
- **Options considered:** Products in a store slice with `createAsyncThunk`, in a route loader, or in a page `useEffect`. Cart item as `{ id, quantity }` or a copy of the product. Totals stored as fields or computed by selectors. Criteria: server data vs client state, who else needs the products, what Task 4 changes, a direct visit to `/cart` after reload, keeping values consistent. Reading: `docs/state-management.md`, `docs/context-api.md`.
- **Decision & justification:**
  - Products: `productsSlice` with `createAsyncThunk`, loaded in the shared `AppLayout`: "by meaning this is server state, but Task 3 wants products and cart in the store; loading in `AppLayout` lets `/cart` get the data after a reload too; in Task 4 the loading and caching move to RTK Query and this duplicate is removed" (translated).
  - Cart item: `{ productId, quantity }`; "title, price and image come from the shared catalog through a selector; on a direct visit to `/cart` show loading until the catalog arrives" (translated).
  - Derived values: only `cart.items` is stored; `totalItems` and `totalPrice` are computed by selectors, "otherwise after removing or changing a quantity the data can get out of sync" (translated).
  - Why not the cart in Context: "when a Context value changes every consumer re-renders, while `useSelector` compares the selected value with `===` and updates a component only when the selector result changes" (translated).
- **Concepts explained:** None this step.
- **TODO:** See the next entry. Cart persistence approach still open. Then the first slice: install the libraries, store with an empty `cartSlice`, layout with header, two placeholder pages.

## 2026-12-21 — React Router mode

- **Did:** Student chose how to set up the router. No code yet.
- **Options considered:** Data Mode (`createBrowserRouter` + `RouterProvider`) or Declarative Mode (`<BrowserRouter>` + `<Routes>`). Criteria: whether loaders are needed when Redux loads the data, how each combines with `<Provider store>`, test setup. Reading: `docs/router.md`.
- **Decision & justification:** Declarative Mode: "loaders are not needed since Redux loads the products through a thunk; `<Provider store>` sits above either router, but Declarative is simpler here, and tests only need the Redux `Provider` and a `MemoryRouter`, while Data Mode would need `createMemoryRouter` and `RouterProvider`" (translated).
- **Concepts explained:** The course `pages.yml` copies `index.html` to `404.html` only for the routing module, so on GitHub Pages a direct visit to a nested URL of this app gets GitHub's 404 page.
- **TODO:** Decide the SPA fallback for deployment. `basename` must follow Vite's base, as in Task 2. Cart persistence approach still open.

## 2026-12-21 — End of session

- **Did:** Planning only: state library, router and mode, data source, store shape and the first take on Context vs store are decided. No code yet.
- **Options considered:** None new.
- **Decision & justification:** Still open, none of them asked yet:
  - Cart persistence approach (middleware / store subscription or a custom hook): Unresolved (not student's call) — not reached this session.
  - Testing strategy (store, components, theme context, API mocking): Unresolved (not student's call) — not reached this session.
  - E2E scope and structure: Unresolved (not student's call) — not reached this session.
  - SPA fallback for deployment: Unresolved (not student's call) — raised, to decide at deployment.
- **Concepts explained:** None this step.
- **TODO:** Next session: answer whether `Provider` goes outside or inside `BrowserRouter`, install `@reduxjs/toolkit`, `react-redux` and `react-router`, write the store with an empty `cartSlice` and typed hooks, `AppLayout` with header and `Outlet`, two placeholder pages, and decide what to do with the starter `App` and its test.

## 2026-12-22 — Store, layout and placeholder pages

- **Did:** Student installed Redux Toolkit, React Redux and React Router and wrote the store with an empty `cartSlice`, typed hooks (`useAppDispatch`, `useAppSelector`), `AppLayout` with a shared header and `Outlet`, placeholder Products and Cart pages, and a redirect from `/` to `/products`. `App` now holds the routes; the starter unit test was deleted. Checked in the browser: the redirect, moving between pages (the header stays mounted) and a direct visit to `/cart` work. Not committed yet.
- **Options considered:** `Provider` outside or inside `BrowserRouter`, and whether the order matters.
- **Decision & justification:** `Provider` outside, `BrowserRouter` inside: "Provider should wrap the app and BrowserRouter provide the routing" (translated). Whether the order matters was not answered.
- **Concepts explained:** None this step.
- **TODO:** See the next entry.

## 2026-12-22 — Isolated store, 404 page and first tests

- **Did:** Student added `setupStore(preloadedState?)` and typed `RootState` from the root reducer, a `NotFoundPage` on a `*` route inside `AppLayout`, `basename` from `import.meta.env.BASE_URL`, two unit tests (navigation, unknown route) and two E2E tests in `e2e/smoke.spec.ts` replacing the starter one. Unit and E2E tests pass; statements 86.66%.
- **Options considered:** One shared store reset between tests, or a function that creates a new store per test. Criteria: setting initial state for a test, `RootState` / `AppDispatch` types. Reading: Redux "Writing Tests".
- **Decision & justification:** `setupStore()` factory, so that tests do not share one store; "tests should call `setupStore()` for each test instead of sharing the app store" (from the student's code comment).
- **Concepts explained:** None this step.
- **TODO:** See the next entry.

## 2026-12-22 — Provider order

- **Did:** Student settled the order of the two wrappers and swapped them back in `main.tsx`.
- **Options considered:** `Provider` outside `BrowserRouter`, or the reverse.
- **Decision & justification:** `Provider` outside. The order does not affect the app: "`Provider` does not read the router context and `BrowserRouter` does not read the Redux store; both only have to wrap the components that need them". Chosen for structure: "the store is global infrastructure, the router is navigation inside the app" (translated).
- **Concepts explained:** None this step.
- **TODO:** Before `productsSlice`: loading state shape, where the request code lives, protection from loading the catalog twice.

## 2026-12-22 — Products slice and API module

- **Did:** Student wrote `productsApi.ts` (`getProducts`, `parseProducts` with a type guard), `productsSlice` with the `fetchProducts` thunk, a `ProductsState` discriminated union, and 8 tests (success, no second fetch, server error, Retry, concurrent request, invalid shape). All 10 unit tests pass; statements 90.69%. The first version failed the type check; the student fixed it with `satisfies ProductsState as ProductsState`, cleared the lint warnings and turned `max-lines-per-function` off for test files in `.oxlintrc.json`. Build and both E2E tests pass.
- **Options considered:** Loading state: separate flags or one `status`. Request code: inside the thunk or in its own module. Double loading: guard in the effect, in the thunk's `condition`, or none. Reading: `createAsyncThunk` docs.
- **Decision & justification:** (translated)
  - One `status` (`idle | loading | succeeded | failed`) plus `error`: "two independent flags allow a contradictory state, loading and error at once; `status` gives one current stage".
  - Separate `productsApi.ts`: "with RTK Query the thunk and its lifecycle handlers go away, but the `Product` type, the URL and `parseProducts` can be reused".
  - `condition` in the thunk: "a request is allowed only from `idle` or `failed`, so `loading` and `succeeded` block a second load and `failed` allows Retry".
- **Concepts explained:** TypeScript narrows a `const` annotated with a union type to the variant assigned to it, so `createSlice` infers only the `idle` state.
- **Student's explanation:** why a skipped request does not set `failed`: "`condition` rejects the second call before the thunk runs, and `dispatchConditionRejection` is `false` by default, so `rejected` is returned to the caller but never dispatched to the store and no reducer runs" (translated).
- **TODO:** Load products in `AppLayout` and show loading, error with Retry and the list.

## 2026-12-22 — Product list page

- **Did:** Student loaded the catalog in `AppLayout`, built `ProductsPage` (loading, error with Retry, empty list, product cards with prices from `Intl.NumberFormat`), added `productsSelectors.ts`, three UI tests in `StrictMode` and an E2E test for Retry with `page.route`. All 13 unit and 3 E2E tests pass; statements 96.77%. Checked in the browser against the real API: 20 products, one request in `StrictMode`, no new request after going to Cart and back. Not committed yet.
- **Options considered:** What to show in `idle`; selecting the whole `state.products` or separate fields; selectors in the component or next to the slice; empty or filled `alt`.
- **Decision & justification:** (translated)
  - `idle` shows "Loading products...": "so the user does not see an empty screen between the first render and `useEffect`".
  - Whole `state.products`: "the component re-renders when the products state changes, not when the cart does, and TypeScript keeps the link between `status` and `error`".
  - `productsSelectors.ts`: "a change of the store shape does not require fixing `state.products` in many components".
  - `alt={product.title}`: "the photo is an important part of the catalog and shows what the title does not; an empty `alt` would make it decorative".
- **Concepts explained:** None this step.
- **TODO:** The loading message has no UI test; the error text shown to the user is technical; the E2E mock still requests an image from `example.com`. Next: cart actions, Add to cart and cart selectors.

## 2026-12-22 — Cart slice and selectors

- **Did:** Student added `addToCart`, `removeFromCart` and `updateQuantity` to `cartSlice`, the selectors `makeSelectCartItemByProductId`, `selectCartTotalQuantity` and `selectCartTotalPrice`, and 15 tests, including reference checks for the selected item. All 28 unit and 3 E2E tests pass; statements 97.93%. No cart UI yet.
- **Options considered:** Adding a product twice; decreasing from 1 (remove or stop at 1); one `updateQuantity` or `increment` / `decrement`, and where to reject `0`, `-1`, `1.5`; what `ProductCard` selects. Reading: Redux "Deriving Data with Selectors".
- **Decision & justification:** (translated)
  - `addToCart` adds 1 to an existing item, a new one starts at 1. No reason given: justification still owed.
  - Quantity stops at 1, the decrease button is disabled there, and `removeFromCart` removes the item. No reason given: justification still owed.
  - One `updateQuantity`, checked in the reducer: "so that an invalid state cannot be written to the store whatever component calls it".
  - `ProductCard` selects only its own cart item: "Immer keeps the references of unchanged items and `useSelector` compares with `===`, so the other cards do not re-render".
- **Concepts explained:** None this step.
- **TODO:** `selectCartTotalPrice` counts a product missing from the catalog as 0: the student to confirm this choice with a reason, and cover it with a test. The joined list selector for the Cart page is not written. How `ProductCard` keeps one selector instance between renders, and whether that selector needs `createSelector`.

## 2026-12-22 — Add to cart in ProductCard

- **Did:** Student moved `ProductCard` to its own file with an Add to cart button and the quantity in the cart, replaced the selector factory with `selectCartQuantityByProductId`, and made `selectCartTotalPrice` return `null` when a product is missing from the catalog. In the browser only the clicked card changes and the quantity survives going to Cart and back; the student saw one component re-render in React DevTools. After the review the student moved price formatting to `utils/formatPrice.ts`, gave each button a name with the product title, and added two component tests: the button, and a `Profiler` test that another card does not re-render. All 31 unit and 3 E2E tests pass; statements 98.11%.
- **Options considered:** What the total shows for a product missing from the catalog; whether the single-item selector needs `createSelector`; the selector factory inside a component.
- **Decision & justification:** (translated)
  - Missing product: "a missing product is not free, so the total is `null` and the header shows that the sum is unavailable, not `$0.00`".
  - No `createSelector` for one product: "`find()` returns an existing object, so the reference stays the same; `createSelector` is more useful for selectors that create new arrays or objects".
  - No factory: "calling it on every render creates a new selector and loses the cache; it would need `useMemo`, and here it is not needed at all".
  - Adding again raises the quantity: "the user adds one more unit, not a second separate line" (owed from the previous entry).
  - Minimum quantity 1: "removing is a separate action, and decreasing must not remove the product unexpectedly" (owed from the previous entry).
- **Concepts explained:** None this step.
- **TODO:** Next: the Cart page list selector, `CartPage` and the header summary.

## 2026-12-22 — Cart page

- **Did:** Student built `CartPage` (rows, quantity buttons, Remove, totals, empty cart, catalog loading and error with Retry), `CartItemRow` in `React.memo`, `selectCartProductIds`, and a `CartSummary` component for the header, with tests for each. All 45 unit and 3 E2E tests pass; statements 98.71%. Checked in the browser: quantities, totals, removing and the narrow layout work.
- **Options considered:** The page passes ready data to rows or only `productId`; what to show when the catalog failed; a product missing from a loaded catalog; quantity buttons or an input.
- **Decision & justification:** (translated)
  - Rows get `productId` and select their own data: "when one quantity changes, only that row re-renders, the others are protected by `React.memo`". The student noted that `CartPage` itself still re-renders, since the list of ids is a new array.
  - Catalog failed: "show the error with Retry but do not hide the cart; the user can still change quantities and remove items".
  - Missing product: "show it as unavailable, do not include its price in the total, and offer Remove so the user can clear it".
  - Buttons instead of an input: "the user cannot leave an empty or fractional value".
- **Concepts explained:** None this step.
- **TODO:** See the next entry.

## 2026-12-22 — Cart summary in the header

- **Did:** Student put `CartSummary` in `AppLayout` in place of the Cart link, made the total's message depend on the catalog status, added the cart loading test and an `AppLayout` test, and rewrote the row test with a re-rendering parent. Checked: that test fails when `memo` is removed. All 47 unit and 3 E2E tests pass; statements 98.81%.
- **Options considered:** With a missing product, show the sum of the other items with a note, or make the whole total unavailable.
- **Decision & justification:** The whole total is unavailable: "a partial sum can mislead the user about the real cost of the cart" (translated). This replaces the earlier choice to leave out only the missing product.
- **Concepts explained:** None this step.
- **TODO:** `CartItemRow` has an `onRender` prop and a `Profiler` used only by the test. The header link to the cart no longer shows that it is the current page. Next: theme with Context, then cart persistence.

## 2026-12-22 — Theme decisions

- **Did:** Student decided how the theme context behaves. No code yet.
- **Options considered:** Initial theme (light, system or saved); saving the theme; `useTheme` without a provider (default value or error); a new provider value on every render. Reading: `docs/context-api.md`, which the student did not manage to open, so they used the official React docs.
- **Decision & justification:** (translated)
  - Initial theme from `prefers-color-scheme`, `light` by default; a saved choice, if added later, takes priority over the system one. No reason given for the system theme: justification still owed.
  - The theme is not saved: "`TASK.md` requires persistence for the cart, not for the theme, so no second `localStorage` entry for now".
  - `useTheme` throws without a provider: "a missing `ThemeProvider` is an architecture mistake, better found at once than hidden by a default value".
  - `useMemo` for `{ theme, toggleTheme }` and `useCallback` for the function: "otherwise each provider render creates a new object and re-renders all consumers even if the theme did not change".
- **Concepts explained:** None this step.
- **TODO:** Write `ThemeProvider`, `useTheme`, the header button, `data-theme` on `<html>` in `useEffect`, colors as CSS variables, and tests.

## 2026-12-22 — End of session

- **Did:** Store, routes, 404 page, product catalog with Retry, cart actions and selectors, Add to cart, Cart page and header summary are done, tested and committed locally. The theme is decided but not written.
- **Options considered:** None new.
- **Decision & justification:** Still open:
  - Cart persistence approach: Unresolved (not student's call) — not reached this session.
  - E2E scope and structure: Unresolved (not student's call) — not reached this session.
  - SPA fallback for deployment: Unresolved (not student's call) — to decide at deployment.
- **Concepts explained:** None this step.
- **TODO:** Theme, cart persistence, E2E journeys, the written Context-vs-store rationale (Feature 6), deployment and the PR into `state-management`. Small leftovers: the test-only `onRender` prop in `CartItemRow`, the current-page mark on the cart link, the technical error text, and the `example.com` image in the E2E mock.

## 2026-12-23 — Theme with Context

- **Did:** Student wrote `ThemeProvider` and `useTheme`, a `ThemeToggle` in the header, `data-theme` on `<html>` set in `useEffect`, and CSS variables in `styles/theme.css`, with three tests (system light and dark, switching, missing provider). All 50 unit and 3 E2E tests pass; statements 98.94%. In the browser the system theme is used and the switch works on the whole page. Not committed yet.
- **Options considered:** None new; follows the theme decisions of 2026-12-22.
- **Decision & justification:** Implements those decisions. System theme first: "the app respects the user's system preference, so nobody with a dark OS has to switch by hand" (translated).
- **Concepts explained:** None this step.
- **TODO:** See the next entry.

## 2026-12-23 — Theme fixes after review

- **Did:** Student replaced the fixed colors with CSS variables and gave the toggle a constant name. A second round removed an unused variable that broke the build, fixed a misspelled CSS variable, added the `prefers-color-scheme` fallback for the first frame, and updated the tests to cover both directions. Checked in the browser: without `data-theme` a dark system already gets the dark colors, and the light theme still works on a dark system. All 50 unit and 3 E2E tests pass; statements 98.93%.
- **Options considered:** Toggle: a changing name, or a constant name with `aria-pressed`. First frame: whether CSS alone can prevent the flash.
- **Decision & justification:** (translated)
  - Constant name "Dark theme" with `aria-pressed`: "what is pressed is the state of the dark theme".
  - First frame: "the user may briefly see the light theme before `useEffect`; a CSS fallback with `prefers-color-scheme` avoids the flash".
  - Test both directions: "light to dark does not prove that dark to light works".
- **Concepts explained:** None this step.
- **TODO:** The visible button text still changes between "Dark mode" and "Light mode" while its accessible name is constant. "Image unavailable" has a contrast of 4.39 (light) and 4.06 (dark), just below 4.5. Next: cart persistence.

## 2026-12-23 — Toggle text and placeholder contrast

- **Did:** Student made "Dark theme" the visible text of the toggle and removed the `aria-label`, and added `--color-placeholder-text` for "Image unavailable" in both themes. The pressed toggle is filled with the primary color. All 50 unit and 3 E2E tests passed before the fill style was added.
- **Options considered:** Whether the pressed state needs a visual style.
- **Decision & justification:** Yes, a fill with the primary color: "a sighted user sees at once that the dark theme is on" (translated). The constant text follows the earlier choice of a constant name with `aria-pressed`.
- **Concepts explained:** None this step.
- **TODO:** Next: cart persistence.

## 2026-12-23 — Cart persistence

- **Did:** Student added `cartStorage.ts` (read, validate, save) and an opt-in `persistCart` option in `setupStore()`: the cart is read while the store is created and saved from `store.subscribe` when `cart.items` changes. Ten tests cover restoring, saving, broken JSON, invalid items, duplicates and storage errors. All 60 unit and 3 E2E tests pass; statements 98.26%. Checked in the browser: the cart survives a reload, an item with quantity -5 is dropped while the valid one stays, and broken JSON gives an empty cart.
- **Options considered:** Sync at the store level (`store.subscribe` or listener middleware) or in a custom hook; saving the whole store or only `cart.items`; who checks bad data; what happens when a write fails. Reading: `docs/state-management.md`, `store.subscribe` docs.
- **Decision & justification:** (translated)
  - `store.subscribe` in `setupStore()`: "the data is in Redux before the first render, and saving does not depend on a mounted component".
  - Only `cart.items`: "the products status, errors and the loaded catalog must not survive a reload".
  - `cartStorage` checks the JSON and each item: "broken JSON gives an empty cart, a partly invalid array keeps only the correct items".
  - Failed write: "the cart keeps working in memory and the interface must not break, but the latest changes may be lost after a reload".
- **Concepts explained:** None this step.
- **TODO:** Next: E2E journeys (scope and structure to decide), the written Context-vs-store rationale, deployment.

## 2026-12-23 — Test leftovers

- **Did:** Student removed the test-only `onRender` prop and `Profiler` from `CartItemRow` and replaced external image addresses in the unit tests with a shared `data:` image. All 61 unit and 3 E2E tests pass.
- **Options considered:** None new.
- **Decision & justification:** Repairing the row isolation test: Deferred by student — revisit after the E2E journeys.
- **Concepts explained:** None this step.
- **TODO:** `e2e/smoke.spec.ts` still uses an image from `example.com`, and that is the only place where a browser loads it. The row isolation test no longer protects `React.memo`: its wrapper is itself in `memo`, so the test passes even when `CartItemRow` has none (checked on a temporary copy).

## 2026-12-23 — E2E journeys

- **Did:** Student wrote six journeys in `e2e/shopping-flow.spec.ts` (add to cart, change quantity, cart kept while navigating, cart restored after a reload, removing down to an empty cart, theme toggle) and moved the API mock to `e2e/helpers/mockProducts.ts` with two products and a `data:` image. All 9 E2E tests pass, also when each is repeated three times; 61 unit tests pass.
- **Options considered:** Journeys beyond the required ones; one spec or several and where the mock lives; clearing `localStorage` by hand; fixing the initial theme. Reading: Playwright docs on browser contexts and `colorScheme`.
- **Decision & justification:** (translated)
  - Added reload, removal and empty cart: "a reload checks the real restore from `localStorage` at startup, removal checks the link UI → Redux → total, and the empty cart checks the behavior after the last item is removed".
  - `smoke.spec.ts` for routing and errors, `shopping-flow.spec.ts` for the cart and theme, a shared mock helper, locators directly in the tests: "one spec covers routing and error handling, the other the user journeys; the shared `mockProducts` gives all tests one catalog and avoids repeating the API setup".
  - No manual `localStorage` cleanup: "Playwright creates a separate BrowserContext with its own storage for each test".
  - `colorScheme: 'light'` in the spec: "the initial `aria-pressed` is always `false`, whatever the OS".
- **Concepts explained:** None this step.
- **TODO:** Repair the row isolation test (deferred until now), write the Context-vs-store rationale, decide the SPA fallback, deploy, open the PR.

## 2026-12-23 — Context vs store rationale (Feature 6, first version)

- **Did:** Student wrote the rationale. The text below is theirs, translated from Russian and shortened.
- **Options considered:** Cart and theme each in Context or in the store. Criteria: how often the value changes, who reads it, what re-renders.
- **Decision & justification:**
  - Cart in the Redux store: "it is used on several pages, changes often, and different components must subscribe to certain parts of its state; Redux selectors help to avoid unnecessary re-renders".
  - Theme in Context: "it is a UI setting for the whole app that affects almost everything but changes rarely; Context gives components the current theme without prop drilling".
  - The theme starts from `prefers-color-scheme`, lives in React state and is applied to the HTML element in `useEffect`. The cart is saved in `localStorage` as the task requires; the theme is not, since the task does not ask for it.
- **Concepts explained:** None this step.
- **TODO:** See the final version below.

## 2026-12-23 — Row isolation test repaired

- **Did:** Student rewrote the `CartItemRow` test: it counts calls of `useAppDispatch`, which each row makes once per render, with no wrapper or `Profiler`. Checked on a temporary copy without `memo`: the test fails with 3 calls instead of 1. All 61 unit tests pass; statements 98.27%.
- **Options considered:** `Profiler` in a wrapper, or counting something the row calls on every render.
- **Decision & justification:** Count `useAppDispatch`: "`useCartItem()` calls it once per row render and the test list does not call it, so only row renders are counted, without test-only props in the component" (translated).
- **Concepts explained:** None this step.
- **TODO:** None for this test.

## 2026-12-23 — Context vs store rationale (Feature 6)

- **Did:** Student wrote the final rationale (translated from Russian).
- **Options considered:** See the first version above.
- **Decision & justification:** "The theme is in React Context because it is a UI setting that changes rarely. `ThemeToggle` uses the context value, and the provider applies the chosen theme to the document root, so CSS variables update the look of the whole interface. The cart is in Redux because its state changes often and is shared by `ProductCard`, `CartSummary` and `CartPage`. Redux selectors let components subscribe only to the values they need, instead of re-rendering every consumer on each cart change. When a product is added, its card and the cart summary update, while existing cart rows can skip the re-render if their props and selected values stay the same. The `CartItemRow` isolation test checks this by adding a new product and verifying that only the newly mounted row renders. The E2E tests also check that quantities and totals behave correctly for the user, including after navigation and a reload."
- **Concepts explained:** None this step.
- **TODO:** Student to say whether the text also goes to `README.md`. Next: SPA fallback, deployment, PR.

## 2026-12-23 — Direct links on GitHub Pages

- **Did:** Student switched `main.tsx` to `HashRouter`, removed `basename` and moved the E2E addresses behind `#`. All 61 unit and 9 E2E tests pass. Checked a build under `/rs-react-setup/state-management/`: the root opens `#/products`, the cart survives a reload on `#/cart`, and an unknown address shows the 404 page.
- **Options considered:** `HashRouter`, a shared `404.html` in the site root, Netlify or Vercel, leaving it as is. Criteria: how addresses look, what changes in the code and E2E, whether the reviewer's link works, whether the task 2 site can break. Reading: the course `pages.yml`, GitHub Pages docs on custom 404 pages.
- **Decision & justification:** `HashRouter`: "the safest option: no change to the shared `404.html`, the Pages workflow or the task 2 setup; on a reload the browser asks the server only for `/state-management/`, and the router handles `#/cart` in the browser". Replacing the root `404.html` could break the routing site, and Netlify or Vercel would mean a separate deployment and another link for the reviewer (translated). Replaces `BrowserRouter` from 2026-12-21; still Declarative Mode.
- **Concepts explained:** None this step.
- **TODO:** Push, check the live site, open the PR into `state-management`.

## 2026-12-23 — Deployment

- **Did:** Pushed the branch; CI and the Pages deployment passed. Checked the live site https://lismaxserg-creator.github.io/rs-react-setup/state-management/: 20 products load, the cart survives a reload on `#/cart`, the theme switches both ways. The task 2 site still works, including a direct link to a character.
- **Options considered:** None new.
- **Decision & justification:** Follows the `HashRouter` decision.
- **Concepts explained:** None this step.
- **TODO:** Open the PR into `state-management` with the live link. The student to explain why `basename` had to go with `HashRouter`.

## 2026-12-23 — Theme toggle named after the action

- **Did:** Student changed `ThemeToggle` on their own: the button text now names the theme it switches to ("Light theme" / "Dark theme"), without `aria-pressed`. Unit and E2E tests were updated; all 61 unit and 9 E2E tests pass. At the student's request the change was not reviewed.
- **Options considered:** The two options from the theme step: a name that changes, or a constant name with `aria-pressed`.
- **Decision & justification:** The changing name, which replaces the constant name chosen earlier the same day: "I looked at it as a user, it was not user-friendly, so I changed it to the option that is clearer to me as a user" (translated).
- **Concepts explained:** None this step.
- **TODO:** None for this step.
