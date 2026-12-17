# Decision log — Character Catalog (Task 2)

## 2026-12-15 — Architecture plan

- **Did:** Student wrote an architecture plan covering routes, layouts, URL state, data fetching and loading/error states. No code yet.
- **Options considered:** Open questions given before the plan: which routes and shared layout the app needs, what a shared link should restore, where each request happens and what the user sees while it loads or fails.
- **Decision & justification:** Shared app layout with an `Outlet`, plus a nested Characters layout with its own `Outlet` for details — "opening a character will not replace the list". Routes: `/characters`, `/characters/:id`, `/about`, `*`.
- **Concepts explained:** None this step.
- **TODO:** Decide what `/` shows, how a missing or invalid `page` is handled, and the testing strategy and E2E scope.

## 2026-12-15 — Router and mode

- **Did:** Student chose the router and its mode. Nothing installed yet.
- **Options considered:** React Router vs TanStack Router, compared on nested layouts, URL and search params, and data loading (`docs/router.md`). Data vs declarative mode was not presented separately; the student chose it in the plan.
- **Decision & justification:**
  - **React Router:** "I want to learn a widely used routing solution in the React ecosystem. Its nested routes, URL management and Data Mode provide everything this project needs without adding unnecessary complexity."
  - **Data Mode:** "it connects data fetching directly to routing through loaders and provides built-in navigation states and route-level error handling." The student notes that Declarative Mode would be enough for an app this size, but accepts the extra complexity to learn route-based data loading.
  - **v8, not the v7 named in the plan:** the student checked the upgrade guide, and the project already meets the requirements (Node 24.16.0, React 19.3.0). Imports come from `react-router` and `react-router/dom`.
- **Concepts explained:** None this step.
- **TODO:** Install the package and build the first slice: router, shared layout and placeholder pages, no data fetching.

## 2026-12-15 — URL schema

- **Did:** Student defined the URL schema: `/characters/:id?page=2&search=rick`.
- **Options considered:** Query params vs path params for page, search and selected item, judged by what a shared link should restore.
- **Decision & justification:** `page` (always present) and `search` as query params, `id` as a path param. The URL is the source of truth "so that users can share links and restore the same view by opening them". A new search resets `page` to 1; opening or closing details keeps `page` and `search`.
- **Concepts explained:** None this step.
- **TODO:** None.

## 2026-12-15 — Root route and 404 placement

- **Did:** Student decided how `/` and unknown routes behave. No code yet.
- **Options considered:** `/` as its own page, as the catalog, or as a redirect, judged by shared URLs, the Back button and where `?page=1` is added. `*` inside or outside the app layout, judged by whether the header and navigation should stay visible.
- **Decision & justification:**
  - **`*` inside `AppLayout`:** the 404 is still a page of the app, so there is no need to remove the shared navigation because of a wrong address.
  - **`/` redirects to `/characters?page=1`:** one main address for the catalog, and `page=1` is in the URL from the start, as the task requires.
  - **`Navigate` with `replace`, not `redirect` in a loader:** this slice has no loaders yet, and `replace` keeps `/` out of the history, so Back does not lead to another redirect.
- **Concepts explained:** None this step.
- **TODO:** Decide how `/characters` without `page` and with an invalid `page` behaves.

## 2026-12-15 — End of session

- **Did:** Installed `react-router` 8.5.4. Planning for the first slice is finished; no routes or components written yet.
- **Options considered:** None this step.
- **Decision & justification:** Testing strategy, E2E scope and structure, and handling of a missing or invalid `page`: Unresolved (not student's call) — not reached this session.
- **Concepts explained:** Nested layouts. The student explained in their own answer that `AppLayout`, `CharactersLayout` and the list stay mounted when a character opens, because their parent routes still match, and only the nested `Outlet` gets `CharacterDetails`.
- **TODO:** Write the route config and `AppLayout` with About and 404 placeholders, then the `/` redirect and `CharactersLayout`. Later: which mounted component shows the details loading indicator, and how to tell the API's 404 for "no results" from a failed request.

## 2026-12-16 — App layout, About and 404 placeholders

- **Did:** Student wrote the route config with `createBrowserRouter` and `RouterProvider`, `AppLayout` (header, navigation, `Outlet`, footer), and the About and 404 pages. After review the student removed the nested `main` from the 404 page, replaced "Go Back" with a link to the catalog, and changed the headings.
- **Options considered:** Which heading should be the page's `h1`: the app name in the shared header or the title of each page, judged by what describes the page to a screen reader.
- **Decision & justification:** Each page has its own `h1` ("About", "Page Not Found", later "Characters"), and the app name in the header is a plain `<p>`: "the app name in the header does not have to be an `h1`" (translated). Reason added on 2026-12-17: "it gives each page a clear semantic heading for screen readers and document structure."
- **Concepts explained:** One visible `main` per page: the layout already provides it, so pages inside the `Outlet` should not add another.
- **TODO:** The starter E2E test still looks for a "Character Catalog" heading, so update it together with the `/` redirect. Move or export the routes so that tests can use them. Add tests before pushing, because CI requires 80% coverage. Then `CharactersLayout`.

## 2026-12-17 — Where the routes live

- **Did:** Student chose the place for the route config. No code yet.
- **Options considered:** Keep the routes and router in `main.tsx`, or move them to a separate file that exports the routes array, the ready router or both. Criteria: can a test use the real routes without rendering the app, and does `main.tsx` stay readable once loaders appear.
- **Decision & justification:** A separate `router.tsx` that exports the ready router: it "keeps main.tsx clean as loaders and route error handling are added, and allows tests to reuse the actual application router without importing the rendering entry point."
- **Concepts explained:** None this step.
- **TODO:** None; the export was revised in the next entry.

## 2026-12-17 — Router exports, redirect and nested Characters layout

- **Did:** Student moved the routes to `src/router/router.tsx`, added the `/` redirect, `CharactersLayout` with a hardcoded list and a `CharacterDetails` placeholder, removed the starter `App`, and wrote two route tests with `createMemoryRouter`. Reviewed; not committed yet.
- **Options considered:** One ready router shared by the app and the tests, or shared routes with a separate router for each test. Criteria: how a test sets its starting URL, and what state is left after the previous test.
- **Decision & justification:** Changed from exporting the ready router to exporting `routes` and a `createAppRouter` factory: "This keeps route definitions shared and prevents router state from leaking between tests."
- **Concepts explained:** None this step.
- **TODO:** Update the starter E2E test, which still looks for "Character Catalog"; add tests for About, the 404 page and opening `/characters/:id` directly.

## 2026-12-17 — Details panel placement

- **Did:** Student replaced the fixed overlay with a two-column grid: the list on the left, a 384px details column on the right. At 768px and below, the details stack under the list. Reviewed at 1024px, 780px and 375px.
- **Options considered:** An overlay, or a column beside the list. Criteria: can the user still use the list and navigation, what happens on a narrow screen, and how well it matches the task's wording.
- **Decision & justification:** Column beside the list. It "keeps the list, header, and footer usable and matches 'beside the list,' whereas the fixed overlay covered the header/footer at 800px and the entire list at 375px."
- **Concepts explained:** Relative links. The student explained that a relative `to` resolves against the route that renders the `Link`, not the current URL, so a link in `CharactersLayout` goes to `/characters/2` even from `/characters/5`.
- **TODO:** On narrow screens, check the stacked layout again once the list holds a full page of results.
