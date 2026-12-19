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

## 2026-12-17 — Characters loader design

- **Did:** Student designed the list loader and described its steps in plain words. No code yet.
- **Options considered:** Empty search: return an empty result, or throw to the route's error UI; judged by what stays on screen and whether Retry makes sense. Request code: inside the loader or in a separate API module; judged by testability and where the response types belong. Missing or invalid `page`: left open for the student to propose.
- **Decision & justification** (translated from the student's answer):
  - **Empty result, not an error:** the heading and search field stay, the user can change the query and carry on, and "it doesn't look like the app is broken". Network and server errors are thrown to the error boundary.
  - **Separate `src/api/` module** (`charactersApi.ts`, `types.ts`): the API function can be tested with different server responses, and the loader with different URLs and parameters.
  - **Missing, non-numeric, zero or negative `page` redirects to `page=1`, keeping `search`:** this brings every URL to one format.
  - **The redirect keeps the current path:** `/characters/5?search=rick` becomes `/characters/5?page=1&search=rick`, so the open character is not lost.
  - **Out-of-range page:** a 404 with `page` above 1 shows "Page not found" and a way back to page 1 that keeps `search`; a 404 on page 1 of a search shows "No characters found". The student notes that the API's 404 is the same in both cases, so the request parameters choose the message.
  - **`charactersApi.ts` handles HTTP statuses:** a 404 returns an empty list with a reason, a 500 or network error throws, and the loader only passes the result on.
  - **`errorElement` on the `characters` route:** the header, navigation and footer stay, and the error screen replaces the list and search.
- **Concepts explained:** `Number` vs `parseInt`: the student compared them and chose `Number` with `Number.isInteger`, because `parseInt` accepts `2abc` as 2. Request cancellation: the student traced `request.signal` from the loader through the API function to `fetch`.
- **TODO:** Write `types.ts` and `charactersApi.ts` with tests (success, 404, 500), then the loader, then the list. Decide how Retry works on the error screen.

## 2026-12-17 — Characters API module

- **Did:** Student wrote `src/api/types.ts`, `src/api/charactersApi.ts` and 6 unit tests with a mocked `fetch`. The student also turned off `max-lines-per-function` for test files in `.oxlintrc.json`.
- **Options considered:** How to type a result that can be a list, "nothing found" or "no such page", so that TypeScript blocks access to data that is not there (reading: discriminated unions in the TypeScript handbook).
- **Decision & justification:** A union with `kind: 'success'` or `kind: 'not-found'`. This differs from the loader design, where a 404 carried a reason. Unresolved (not student's call) — the review has only now asked why the reason was dropped and which layer will choose the message.
- **Concepts explained:** None this step.
- **TODO:** Say where "No characters found" and "Page not found" are told apart; add a test for special characters in `search`. Then write the loader.

## 2026-12-17 — Telling the two 404 cases apart

- **Did:** Student added a `reason` (`no-results` or `page-out-of-range`) to the `not-found` result. When a page above 1 returns 404, the API module now requests page 1 with the same search to find out which case it is. Tests cover both cases and special characters in `search`, and use a real `Response`. After review the student moved the error creation into one helper and tested a failure of the second request.
- **Options considered:** Choose the message in the API module, the loader or the component. Criteria: who has `page` and `search`, where it is easiest to test, and whether the check is repeated.
- **Decision & justification:** The API module. It owns the API logic and receives `page` and `search`. The extra request is worth it because it runs only on a 404 and tells "no results" from a page that does not exist (translated).
- **Concepts explained:** Type assertions. The student explained that TypeScript works at compile time, so `as CharactersResponse` does not check the JSON: a 200 response without `results` would pass the build and throw a `TypeError` at `data.results.map`.
- **TODO:** Later, read the JSON as `unknown` and check its shape before use (the student's own proposal). Next: the list loader.

## 2026-12-17 — Characters loader

- **Did:** Student wrote `src/router/charactersLoader.ts` and attached it to the `characters` route with a `HydrateFallback` ("Loading characters..."). Four loader tests run it in a memory router with a mocked `fetch`; the route tests now mock `fetch` too.
- **Options considered:** Put the loader inside `router.tsx` or in its own module, judged by how easily it can be tested and read.
- **Decision & justification:** A separate module, "because URL validation, redirects and API orchestration deserve independent testing and should not clutter the route configuration." The `page` check now uses the pattern `^[1-9]\d*$` with `Number.isSafeInteger` instead of the `Number` and `Number.isInteger` check chosen earlier: the pattern "accepts only positive integers in plain decimal notation", `Number.isSafeInteger` also guards against unsafe numbers, and "the URL should have one predictable format" (translated).
- **Concepts explained:** None this step.
- **Decision & justification (follow-ups, translated):**
  - **`/` redirects to plain `/characters`:** the loader adds `page=1`, so the rule lives in one place. The student accepts the extra step `/` → `/characters` → `/characters?page=1`.
  - **E2E mocks the Rick and Morty API with Playwright's `page.route()`:** otherwise CI depends on a third-party service, and a slow or failing API could break tests while the app works. E2E should check the app's user journeys, not someone else's server.
- **TODO:** Change the `/` redirect; render the loader data in the list; mock the API in E2E when writing the specs.

## 2026-12-18 — End of session

- **Did:** Router, layouts, `/` redirect, details placeholder, API module and list loader are committed locally (last code commit `057772d`); nothing pushed. The list still shows hardcoded links.
- **Options considered:** None this step.
- **Decision & justification:** E2E structure (page-object helpers vs inline selectors) and which journeys to cover: Unresolved (not student's call) — not reached this session. Where the details loading indicator lives: Unresolved (not student's call) — the details loader is not written yet.
- **Concepts explained:** None this step.
- **TODO:** Change the `/` redirect to `/characters`; render the loader data in `CharactersLayout` with tests; then pagination, search, the details loader, the error UI and Retry, E2E specs with a mocked API, and deployment.

## 2026-12-18 — Character list from loader data

- **Did:** Student replaced the hardcoded links in `CharactersLayout` with loader data from `useLoaderData<typeof charactersLoader>()`: character names linking to `/characters/:id` with the current `page` and `search`, or a "No characters found" / "Page not found" message by `reason`. "Page not found" has a "Go to first page" link that sets `page=1` and keeps the other parameters. The `/` redirect now goes to plain `/characters`. Three component tests cover both messages and the link. Reviewed in the browser with the real API.
- **Options considered:** None this step; it follows the loader design.
- **Decision & justification:** Implementation of earlier decisions. Absolute links instead of relative: the absolute path "states the final address and does not depend on where the component sits in the route tree", while the relative one also works in the current structure. No link for "No characters found" yet: "without a search field it gives no extra action"; once search exists, the message sits next to the field (translated).
- **Concepts explained:** `import type`: the student explained that the import is used only for `typeof charactersLoader`, so it is removed at compile time and the loader does not enter the component's runtime bundle.
- **TODO:** Pagination controls, then search.

## 2026-12-18 — Pagination design

- **Did:** Student chose how pagination looks and works. No code yet.
- **Options considered:** Controls: previous/next only, page numbers, or previous/next with "Page X of Y"; judged by what the API returns, 40+ pages without a search, and phone screens. Navigation: `Link` with a ready URL, or a button calling `navigate` / `setSearchParams`; judged by opening in a new tab, screen readers and testing. Next/previous availability: `info.next` / `info.prev`, or comparing `page` with `info.pages`. Reading: `useSearchParams` and `Link` in the React Router docs.
- **Decision & justification** (translated from the student's answer):
  - **Previous, Next and "Page X of Y":** the API gives the total page count, and this layout stays usable with 40+ pages, especially on a phone.
  - **`Link`:** links can be opened in a new tab, copied and used with browser history, which fits the URL being the source of state.
  - **`info.prev` / `info.next` for availability:** the API already says whether those pages exist; the current page comes from the URL and the total from `info.pages`.
  - **No pagination on "No characters found" or "Page not found":** it only makes sense after a successful load.
- **Concepts explained:** None this step.
- **TODO:** None; settled in the next entry.

## 2026-12-18 — Pagination controls and loading state

- **Did:** Student added `Pagination.tsx` (Previous, "Page X of Y", Next), a shared `createCharactersPageDestination` helper used by Previous, Next and "Go to first page", and a "Loading characters..." message from `useNavigation` while the list loads. Five pagination tests and two new layout checks. Reviewed in the browser with the real API.
- **Options considered:** On the first or last page: hide the control, or show it inactive; judged by layout stability and what a screen reader hears, given that `Link` has no `disabled`. With a character open, paging keeps `/characters/:id` or goes to `/characters`; judged by user expectation, whether the selected character should be in the visible list, and the task's rule that the URL reflects page and selected item.
- **Decision & justification** (translated from the student's answer):
  - **Inactive `<span aria-disabled="true">` instead of a link:** the controls stay in place and the layout does not jump; the student expected screen readers to announce the disabled state.
  - **Paging closes the details:** otherwise the panel would show a character from the previous page who is no longer in the visible list.
  - **Separate `Pagination` component and one URL helper:** easier to test and no duplicated URL code.
  - **Keep the old list and show a loading message:** React Router keeps the current UI while the next route's data loads.
- **Concepts explained:** None this step.
- **TODO:** None; follow-ups in the next entry.

## 2026-12-18 — Pagination accessibility, loading test and search design

- **Did:** Student replaced the inactive `span`s with disabled `<button>`s (the accessibility tree now shows `button "Previous"`), moved the loading message into a header row next to the heading so the list no longer shifts, split `CharactersLayout` into header and content parts, and tested the loading message with a deferred loader promise.
- **Options considered:** Search: submit or search while typing; React Router `<Form>` or a custom form with `setSearchParams` / `navigate`; push or replace in history. Criteria: API requests, the Back button, resetting to page 1, testing. Reading: `Form` and `useSearchParams` in the React Router docs.
- **Decision & justification** (translated from the student's answer):
  - **Disabled `<button>` for inactive controls:** the browser gives a native button the disabled semantics in the accessibility tree, with no hand-written ARIA roles (translated, added 2026-12-19).
  - **Search on submit (Enter or a Search button):** no API request for every typed character; a new search always sets `page=1`.
  - **`<Form method="get" action="/characters">`:** a semantic HTML form that navigates through React Router and runs the loader, so no hand-made submit logic.
  - **Push:** each confirmed search adds a history entry, so Back returns to the previous search; this is the default for `<Form>`.
- **Concepts explained:** None this step.
- **TODO:** None; done in the next entry.

## 2026-12-19 — Search form and details layout fix

- **Did:** Student wrapped the search, list and pagination in `.characters-layout__main`, so the grid has three items (header, main, details) and the details sit beside the list again. Added `CharactersSearch` with React Router `<Form method="get" action="/characters">`, a hidden `page=1`, hidden inputs for other current parameters, and a controlled input that is reset with `key={location.search}`. Added 3 search tests and the first E2E spec, which mocks the API with `page.route()` and checks the details position by bounding boxes. Checked in the browser: searching from `/characters/1?page=3` goes to `/characters?page=1&search=...`, and Back restores the URL and the empty field.
- **Options considered:** Layout fix: change the grid or wrap some items; checked by a jsdom unit test or a Playwright E2E. Search details: how `page=1` and other parameters reach a GET form, what an empty search puts in the URL, and how the field follows Back (`defaultValue`, `value`, `key`).
- **Decision & justification** (translated from the student's answer):
  - **One `.characters-layout__main` wrapper:** with the pagination in column 1 of a new row, the `<aside>` went next to it; three grid items put the details beside the list.
  - **Check the layout in Playwright:** jsdom does not compute CSS Grid geometry, so element coordinates must be measured in a real browser.
  - **`page=1` and other parameters as hidden inputs:** a GET form sends only its own fields.
  - **Empty or blank search is left out of the URL:** `/characters?page=1&sort=name` instead of `search=`, so the URL is cleaner and one state has one form.
- **Concepts explained:** CSS Grid auto-placement: the student traced why the `<aside>` landed in the pagination row.
- **TODO:** None; follow-ups in the next entry.

## 2026-12-19 — Search trimming, E2E locator and details plan

- **Did:** Student moved the search value into a hidden input with the trimmed text, so ` morty` submits `search=morty`. The main area is now a `section` labelled "Character search and results", and the E2E spec finds it by role instead of CSS class. Not committed yet.
- **Options considered:** Next step: the details loader, the error UI, or E2E specs. E2E structure: a shared API mock or a copy in each spec, page objects or inline locators, the four required journeys or more.
- **Decision & justification** (translated from the student's answer):
  - **Details loader next:** `getCharacter(id, signal)` in the API module, `characterDetailsLoader.ts` reading `id` from `params`, real name, status, species and image in `CharacterDetails`, and a loading indicator inside the panel.
  - **E2E structure:** Deferred by student — no page objects or fixtures yet; decide the shared mock and structure when writing the E2E journeys.
  - **E2E scope:** the four required journeys plus opening a character URL directly and Back after a search, because they check nested routing and the URL as the source of state.
- **Concepts explained:** None this step.
- **TODO:** None; settled in the next entry.

## 2026-12-19 — Details loading and invalid id

- **Did:** Student added a test for the trimmed search value. No details code yet.
- **Options considered:** Details loading indicator: `useNavigation` in `CharactersLayout` with a placeholder panel in place of the `Outlet`; a loader that returns a promise shown with `<Suspense>` / `<Await>`; or no details loader and a `useEffect` fetch. Criteria: does the URL match the screen during loading, what happens on fast 5 → 6 → 7 clicks, and fit with the Data Mode decision (reading: React Router streaming guide). Invalid `id`: `/characters/abc` vs `/characters/999999`, and which route's `errorElement` catches a details error.
- **Decision & justification** (translated from the student's answer):
  - **`useNavigation` in `CharactersLayout` with a placeholder panel:** it keeps Data Mode, shows the state before `CharacterDetails` is mounted, and lets React Router cancel stale requests on fast clicks. The current URL stays until the navigation finishes, and `navigation.location` holds the target.
  - **Invalid `id`:** `/characters/abc` is rejected locally as a wrong format; `/characters/999999` has a valid format but the API returns 404. Both show "Character not found" in the panel.
  - **`errorElement` on the `:id` route:** so the list does not disappear when the details fail.
- **Concepts explained:** None this step.
- **TODO:** Decide whether "Character not found" is a returned result or a thrown 404 that the `:id` `errorElement` shows. Then write `getCharacter` with tests.

## 2026-12-19 — getCharacter

- **Did:** Student added `getCharacter({ id, signal })` to the API module. It throws `CharactersApiError` for any non-OK status, including 404, reads the JSON as `unknown` and checks it with an `isCharacter` type guard before returning it. Six tests cover success, 404, 500, network errors, cancellation and an invalid response. The student also raised `max-lines` for test files to 450 (still a warning) in `.oxlintrc.json`.
- **Options considered:** None new; the API shape follows the error-handling design of `getCharacters`.
- **Decision & justification:** Implementation step. The JSON check carries out the student's earlier idea of reading responses as `unknown`. Unlike `getCharacters`, a 404 here is thrown rather than returned; the details loader decision follows in the next entry.
- **Concepts explained:** None this step.
- **TODO:** None; see the next entry.

## 2026-12-19 — How "Character not found" reaches the screen

- **Did:** Student decided how the details loader reports a missing character. No loader code yet.
- **Options considered:** Return `{ kind: 'not-found' }` and let `CharacterDetails` draw the message, or throw a 404 for the `:id` route's `errorElement`. Criteria: where the "not found" and "server error" code lives, whether "not found" needs Retry, and consistency with the list. Reading: `data()` and `isRouteErrorResponse` in the React Router docs.
- **Decision & justification:** Throw `data(..., { status: 404 })` and show it in the `errorElement` of the `:id` route: "a missing character does not need Retry, technical errors do, and a separate boundary keeps the list and separates the details error from the parent UI" (translated).
- **Concepts explained:** None this step.
- **TODO:** Write `characterDetailsLoader` with the `id` format check and tests; then the `:id` `errorElement`, the loading placeholder in `CharactersLayout`, and real data in `CharacterDetails`.

## 2026-12-19 — Character details loader

- **Did:** Student wrote `characterDetailsLoader`: it checks `params.id`, throws `data('Character not found', { status: 404 })` for a bad format without calling the API, turns a `CharactersApiError` 404 into the same thrown 404, and lets other errors through. The `page` and `id` checks now share `parsePositiveSafeInteger` in `src/utils/`. The loader is tested as a plain function with `params` and a `Request`: valid id, four invalid ids, API 404 and API 500. Not attached to the route yet.
- **Options considered:** Test the loader through a memory router or call it directly as a function; reuse the `page` check for `id` or write a new one.
- **Decision & justification:** Implementation of the logged 404 decision. The student called the loader directly (no redirect to follow) and reused one parser for `page` and `id`; no reason stated in words.
- **Concepts explained:** None this step.
- **TODO:** The invalid-id tests check `data()`'s internal shape (`type: 'DataWithResponseInit'`); consider checking only the status. Attach the loader to `:id`, add its `errorElement` and the loading placeholder, then real data in `CharacterDetails`.

## 2026-12-19 — Details route, error boundary and loading placeholder

- **Did:** Student attached `characterDetailsLoader` and `CharacterDetailsError` to the `:id` route. The error element tells a 404 ("Character not found", Close, no Retry) from other errors ("Unable to load character", Retry through `useRevalidator`). `CharacterDetails` shows the real name, portrait, status and species. `CharactersLayout` shows a "Loading character..." placeholder panel instead of the `Outlet` while navigating to another `/characters/:id`. Four route tests cover 404, Retry after a 500, real data and the placeholder; the loader tests no longer check `data()`'s internal type. Checked in the browser: `/characters/999999` and `/characters/abc` show "Character not found" with the list still visible, and opening a character shows the placeholder and requests only `/api/character/:id`. Not committed yet.
- **Options considered:** Retry with `useRevalidator`, which reruns every active loader, with or without `shouldRevalidate` on the list route; a descriptive `alt` for the portrait or an empty one. Criteria: requests on Retry, what a screen reader hears next to the `h2`. Reading: `useRevalidator` and `shouldRevalidate` in the React Router docs.
- **Decision & justification:** `shouldRevalidate` on `characters` skips the list loader when `page` and `search` have not changed, "so as not to reload the list if its parameters did not change" (translated). Portrait `alt=""`: "the name is already announced in the `h2`, the image is an illustration, so repeating the name adds nothing" (translated). `.character-details__loading` moved to `CharacterDetails.css`, where the block lives.
- **Concepts explained:** None this step.
- **TODO:** `shouldRevalidateCharacters` has no test (router.tsx coverage 83%), and its type import sits mid-file. Next: the list route's `errorElement` with Retry, then E2E journeys.

## 2026-12-19 — Retry test and list error boundary

- **Did:** Student added an integration test on the real `routes` with `createMemoryRouter`: the details request fails with 500, Retry loads the character, and the list was requested once while the details were requested twice. The type import in `router.tsx` moved to the top, the test moved into the `describe` block, and the `../api/types` imports were merged.
- **Options considered:** Test `shouldRevalidateCharacters` directly with two URLs, or through the router after Retry. For the list error: `errorElement` on `characters`, and whether it needs a separate 404 case. Criteria: what the test proves to the user, what stays on screen when the list fails.
- **Decision & justification:** Integration test, "it checks what matters to the user: on Retry the details reload and the list is not requested again" (translated). List `errorElement` on `characters`: "it replaces the whole `CharactersLayout`, including search and list, but keeps `AppLayout`; no separate 404 case, since `getCharacters` already turns 404 into `not-found`, shown as an empty state" (translated).
- **Concepts explained:** Checking that a test can fail: the student commented out `shouldRevalidate`, the Retry test failed with two list requests instead of one, then restored the line and the test passed again.
- **TODO:** The branch where list params change (`router.tsx:33`) has no test. Next: write the list `errorElement` with Retry.

## 2026-12-19 — Retry for the list and `shouldRevalidate`

- **Did:** Before writing the list `errorElement`, the student traced what `revalidate()` does with `shouldRevalidateCharacters`. No code yet.
- **Options considered:** Not a choice yet: a prediction to check. Reading: `shouldRevalidate` in the React Router docs.
- **Decision & justification:** Student's prediction: "on `revalidate()` the current and next URL are the same, so `listParamsChanged` is false, our function returns false and blocks the list loader, even though `defaultShouldRevalidate` is true" (translated). Still to be checked with a test, since the function may not be consulted for a route whose loader threw and has no data.
- **Concepts explained:** None this step.
- **TODO:** Write a failing-first test: list request fails with 500, Retry, list appears. Then decide how Retry should work based on the result.

## 2026-12-19 — List error boundary with Retry

- **Did:** Student added `CharactersError` as the `errorElement` of `characters`: heading "Unable to load characters", a message with the HTTP status (or a connection hint when there is none), Retry through `useRevalidator`, and a "Go to About" link as a way out. A router test fails the first list request with 500, presses Retry and sees the list, with two list requests in total.
- **Options considered:** How the user leaves the error screen when Retry does not help; whether `shouldRevalidate` blocks Retry.
- **Decision & justification:** The test passed, so the earlier prediction did not hold: Retry reloads the list even though `shouldRevalidateCharacters` would return false for the same URL. "Go to About" chosen as the way out; no reason stated yet.
- **Concepts explained:** A route whose loader threw has no data, so the router reloads it on revalidation instead of keeping it.
- **TODO:** See the next entry.

## 2026-12-19 — List error exit and E2E structure

- **Did:** Student explained the Retry result and chose the E2E structure. No code yet.
- **Options considered:** Error exit: Retry only, a link to About, or a reset to `/characters?page=1`. E2E mocks: a copy in each spec, a shared helper, or a custom fixture. Locators: inline in specs or a page object. Criteria: duplication, what breaks when markup changes, readability for a reviewer. Reading: Playwright fixtures and locators docs.
- **Decision & justification:**
  - Why Retry worked: "a failed loader leaves no entry for its route in `state.loaderData`, and the router checks this before `shouldRevalidate`, so the loader runs as a first load and our function never gets to return false" (translated).
  - Exit: Retry only, "About is unrelated to the problem, and `/characters?page=1` reruns the same loader and shows the error again while the API is down" (translated).
  - Network error test: reject `fetch` with `TypeError('Failed to fetch')`, which has no status, and check the connection message.
  - E2E mocks: a shared helper such as `mockRickAndMortyApi(page)` with per-test overrides, "two specs and a simple `page.route` do not need a fixture yet" (translated).
  - Locators: role, label and text locators inline, no page object, "they follow what the user sees and do not depend on CSS classes; a page object only pays off with many repeated steps" (translated).
- **Concepts explained:** None this step.
- **TODO:** Remove the About link from `CharactersError` and add the network-error test. Then the E2E journeys required by the task: pagination, opening and closing details, search, 404. Then deployment with SPA fallback.

## 2026-12-19 — E2E mock helper and pagination journey

- **Did:** Student removed the About link from `CharactersError` and added a unit test for a network error (`fetch` rejects with `TypeError`). Added `e2e/helpers/mockRickAndMortyApi.ts`: six fake characters, two per page, filtering by `name`, 404 for an empty search, an out-of-range page or an unknown id, `next`/`prev` built like the real API, and optional `getCharacters` / `getCharacter` overrides per test. First journey `e2e/characters-pagination.spec.ts`: page 1 → Next → page 2, checking names, "Page X of Y" and the URL. Removed the unused `.characters-error__link` styles. `e2e/example.spec.ts` (root redirect) was first deleted, then restored unchanged.
- **Options considered:** How the helper lets a test override responses and how it answers per `page`.
- **Decision & justification:** Implementation of the logged E2E structure: overrides are functions that get the parsed query or id and may return nothing to fall back to the default data; the default data computes pages from the filtered list. The redirect spec was restored after the question whether the unit test is enough; no reason stated.
- **Concepts explained:** None this step.
- **TODO:** `example.spec.ts` still calls the real API, against the decision to mock it in E2E. E2E files are not type-checked by `tsc` (`tsconfig.json` includes only `src`). Remaining journeys: details open/close, search, 404, direct link, Back after search.

## 2026-12-19 — E2E journeys

- **Did:** Student renamed `example.spec.ts` to `navigation.spec.ts` and mocked the API there: the root redirect and the 404 page with its link back. Added `characters-details.spec.ts` (open and close details keeping `page=2`; direct visit to `/characters/3?page=2` shows the list and the details) and `characters-search.spec.ts` (search resets to page 1, empty state, Back restores the URL and the field). All required journeys are covered; 9 E2E tests pass against the built app. Not committed yet.
- **Options considered:** Where the redirect test belongs: its own file or a navigation spec next to the 404.
- **Decision & justification:** Navigation spec, "the redirect test logically belongs to navigation, like the 404 check" (translated). The mock is set up before `page.goto('/')`.
- **Concepts explained:** None this step.
- **TODO:** The Close link and the search box are found by role without a name. Check that a journey fails when the feature breaks. Next: deployment with SPA fallback.

## 2026-12-19 — Deployment host

- **Did:** Student chose where to deploy and shared the course announcement. Read the course `pages.yml` together: it builds with `pnpm build --base="<pages base>/routing/"` after a successful CI run on a `routing_*` push, and copies `routing/index.html` to the site's `404.html`. No code yet.
- **Options considered:** GitHub Pages through the course `pages.yml`, or Netlify / Vercel. Criteria: what has to be set up by hand, how the SPA fallback works, what the course expects. Then: how `base` and the router's `basename` stay in step, and how direct visits to nested URLs reach `index.html`.
- **Decision & justification:** GitHub Pages through the course workflow, which "already exists and deploys `routing_*` branches by itself" (the student quoted the option and the course announcement rather than giving a reason of their own).
- **Concepts explained:** The workflow sets Vite's `base` from outside, and the course already provides the `404.html` fallback for the routing module.
- **TODO:** The router still assumes it lives at `/`: decide how `createBrowserRouter` gets the same base as Vite. Check locally with a build under a sub-path before pushing.

## 2026-12-19 — Router basename

- **Did:** Student decided how the router learns the deploy sub-path. No code yet.
- **Options considered:** How one base value reaches both Vite and `createBrowserRouter`. Reading: Vite "Env Variables" (`import.meta.env.BASE_URL`) and the `basename` option of `createBrowserRouter`.
- **Decision & justification:** Pass `import.meta.env.BASE_URL` as `basename`, "so React Router uses the same `base` Vite got at build time, including one passed on the command line; the router strips the prefix when matching, so `<Navigate to="/characters">` leads to `/rs-react-setup/routing/characters`" (translated).
- **Concepts explained:** None this step.
- **TODO:** Make the change in `createAppRouter`, then check a local build and preview under `/rs-react-setup/routing/`: root redirect, opening a character, reload on a nested URL.

## 2026-12-19 — First deploy and basename check

- **Did:** Pushed `routing_lismaxserg-creator` at the student's request; CI run 14 passed and the course workflow deployed the site. Without `basename` the deployed root shows the app's 404 page. The student then added `basename: import.meta.env.BASE_URL` to `createAppRouter` and changed the list loading check in `CharactersLayout` to compare against `${BASE_URL}characters`. Checked a local build under `/rs-react-setup/routing/`: direct visits, opening and closing details, Next, the search form action and the 404 link all stay inside the sub-path, and the list indicator shows. Not committed yet.
- **Options considered:** None new.
- **Decision & justification:** Implementation of the logged basename decision.
- **Concepts explained:** `useLocation()` gives the path without the basename, while `useNavigation().location` keeps it.
- **TODO:** See the next entry.

## 2026-12-19 — Sub-path fixes

- **Did:** Found in the sub-path build: the `/` redirect doubled the prefix (`charactersLoader` built its redirect from the full `request.url` path) and the details placeholder never appeared (its check compared a full path with a basename-free one). Student added `stripBasePath(pathname, baseUrl = import.meta.env.BASE_URL)` with four unit tests, used it in the loader redirect and in both loading checks in `CharactersLayout`, and added tests that run the router with a `basename` and a stubbed `BASE_URL`: root redirect, loader redirect, and the details placeholder. 56 unit tests pass. Checked a sub-path build: `/` opens `…/routing/characters?page=1`, the details placeholder and the list indicator show, `?search=rick` gets `page=1`. Not committed yet.
- **Options considered:** How to catch sub-path bugs before deploying: unit tests with a `basename`, or E2E built with the CI `--base`.
- **Decision & justification:** Unit tests with a `basename`; no reason stated in words.
- **Concepts explained:** A loader's `request.url` carries the full path, and a redirect from a loader is resolved under the basename again.
- **TODO:** E2E first failed locally because a sub-path `pnpm preview` was still running on port 4173 and Playwright reused it; after stopping it the student reports all E2E pass. Next: open the PR into `routing` with the live link.
