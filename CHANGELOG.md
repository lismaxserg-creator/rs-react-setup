# Decision log — Weather Dashboard (Task 1)

## 2026-12-10 — Project structure & state ownership (sketch)

- **Did:** Student proposed a feature-based layout (`app/`, `features/weather-search`, `features/saved-locations`, shared `components/`, `hooks/useLocalStorage`, `services/weatherApi`, `types/`, `utils/`, `test/setup`) and described state ownership. No code written yet.
- **Options considered:** Sketch reviewed through questions about component ownership of state, where fetches are triggered, where errors surface, where the Error Boundary sits, and where tests live.
- **Decision & justification:** Search text and selected units are owned by `WeatherSearch` via `useState`, because "no other component needs it"; units are included in the saved location on Add. The saved collection lives at the `App` level (common parent) through `useSavedLocations`. `useWeatherSearch` "holds the current search result, loading state and error state, and handles the search request lifecycle."
- **Concepts explained:** Folder tree (where code lives) vs state ownership (who owns and passes data); lifting state to the common parent.
- **TODO:** How the search result reaches the Add action (props not yet defined); why `useWeatherSearch` / `useSavedLocations` earn extraction (custom-hook decision); `useState` vs `useReducer` for the collection (open: `savedLocations.reducer.ts` is only a placeholder); where effects trigger search and per-item refetch; Error Boundary placement; `tempC` vs units (`utils/temperature.ts`); test file location.

## 2026-12-10 — Custom-hook boundary

- **Did:** Decided which logic is extracted into custom hooks beyond `useLocalStorage`. No code written yet.
- **Options considered:** Keep logic inline in the component vs extract it into a custom hook. Criteria: reusability, testing the logic in isolation, and keeping components focused on rendering. Reading: `docs/hooks.md` → _Custom Hooks_.
- **Decision & justification:** Extract `useWeatherSearch` (current result, loading and error state, search request lifecycle): "it encapsulates API-related state, effects and cleanup, keeping `WeatherSearch` focused on rendering and user interaction. It will also be easier to test independently." Extract `useSavedLocations` (collection plus add/remove/refetch, persisted via `useLocalStorage`): "it encapsulates the collection's business logic and state updates, keeping `App.tsx` focused on connecting components rather than implementing that logic."
- **Concepts explained:** When logic earns extraction into a hook; hooks composing other hooks (`useSavedLocations` → `useLocalStorage`).
- **TODO:** Define each hook's return shape when it is implemented.

## 2026-12-10 — `useState` vs `useReducer` for saved locations

- **Did:** Kept `savedLocations.reducer.ts` as a placeholder only. No code written yet.
- **Options considered:** `useState` vs `useReducer` for the `SavedLocation[]` collection plus the per-item `idle → loading → success/error` lifecycle. Criteria: keeping add/remove/refetch consistent as the collection changes, expressing each item's lifecycle, and unit-testing the update logic in isolation. Reading: `docs/hooks.md` → _Basic Hooks_ (`useState`) and _Advanced Hooks_ (`useReducer`).
- **Decision & justification:** Deferred by student. "Both could work"; they want to see how complex the state updates and fetch lifecycle get first. Revisit before any collection-update code for Feature 4 is written.
- **Concepts explained:** —
- **TODO:** Make and justify the choice before implementing `useSavedLocations`' update logic.

## 2026-12-10 — Where fetches are triggered (`useEffect` placement & cleanup)

- **Did:** Planned where the search and per-item refetch effects live. No code written yet.
- **Options considered:** Where the effect that triggers each request lives (service vs feature hook vs component) and how it cleans up (abort or ignore stale responses, no updates after unmount, no duplicate requests). Reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`).
- **Decision & justification:** `weatherApi.ts` only builds requests and talks to Open-Meteo. The search effect lives in `useWeatherSearch`, fires only on explicit submit (not per keystroke), and aborts in-flight requests with `AbortController`. The refetch effect lives in `SavedLocationCard` (or a small per-card hook): Refetch marks the item `loading` through `useSavedLocations`, the card's effect reacts, fetches, and reports success or failure to the collection. The student's reason: "this keeps each card's fetch lifecycle completely independent."
- **Concepts explained:** —
- **TODO:** Settle the search effect's dependency (does submitting the same query twice refetch?); a persisted `loading` status after reload; aborting when a card is removed mid-fetch.

## 2026-12-10 — Error Boundary & error handling design

- **Did:** Planned Error Boundary placement and how expected errors surface. No code written yet.
- **Options considered:** Boundary placement (whole app vs dashboard subtree vs per widget), fallback and recovery, logged vs surfaced, and how the test button demonstrates it. Reading: `docs/README.md` → Error Boundary link.
- **Decision & justification:** The `ErrorBoundary` wraps the dashboard subtree (`WeatherSearch` + `SavedLocations`), not the whole app shell, "so if something crashes inside the dashboard, the header and main layout stay intact." The test button sits outside the boundary but forces a render error inside it. `ErrorMessage` shows expected errors in the search result and in each `SavedLocationCard`. In the student's words: "`ErrorBoundary` catches unexpected rendering crashes, while `ErrorMessage` handles anticipated app and network errors."
- **Concepts explained:** —
- **TODO:** What the fallback shows and how the user recovers; how the outside button makes a child throw during render; where the error is logged.

## 2026-12-10 — Temperature units & the `tempC` field

- **Did:** Planned how units map to requests and how temperature is stored and shown. No code written yet.
- **Options considered:** Prompted by the `tempC` field vs per-location `units`: where unit conversion happens (request, storage, render).
- **Decision & justification:** Map `metric` → Celsius and `imperial` → Fahrenheit through Open-Meteo's `temperature_unit` param. Normalize responses to Celsius before storing (`tempC`), and convert at render time based on each location's units, because "this keeps our underlying data shape consistent no matter how the user chooses to view it." `utils/temperature.ts` holds the conversion.
- **Concepts explained:** —
- **TODO:** Reconcile requesting in °F with immediately normalizing back to °C (a round trip of conversions, with rounding) against the requirement to fetch "in the selected units".

## 2026-12-10 — Search result → saved list handoff

- **Did:** Defined how the current search result reaches the collection owned by `App`. No code written yet.
- **Options considered:** Where the Add button is rendered and how the result and units travel to the common parent that owns the collection.
- **Decision & justification:** The Add button is rendered in `SearchResult` (a child of `WeatherSearch`). `App` passes an `onAddLocation` callback down through `WeatherSearch` to `SearchResult`. This follows from the state placement already chosen: the result and units live in `WeatherSearch`, and the collection lives in `App` via `useSavedLocations`.
- **Concepts explained:** Lifting state up: data flows down as props, and changes flow up through callbacks.
- **TODO:** Decide what `onAddLocation` receives, and who builds the full `SavedLocation` (`id`, initial `status`).

## 2026-12-10 — Test file location

- **Did:** Chose where test files live. No tests written yet.
- **Options considered:** Colocated (`X.test.tsx` next to `X.tsx`) vs a separate `src/test/` tree mirroring the source. Criteria: finding a component's test, moving a feature folder, and coverage/config includes. Reading: `docs/README.md` → Vitest / RTL links.
- **Decision & justification:** Declined by student. Chose a separate `src/test/` tree mirroring the source, but gave no reason. Justification still owed.
- **Concepts explained:** Colocated vs separate test layouts.
- **TODO:** One-line reason for the separate tree.

## 2026-12-10 — Test file location: justification provided

- **Did:** The student supplied the justification owed above.
- **Options considered:** As above.
- **Decision & justification:** Separate `src/test/` tree, because "the source code is not intermixed with the tests", "all tests are located in one place", and it is "easier to get an overall picture of test coverage."
- **Concepts explained:** The coverage report is generated per source file whichever folder the tests live in, so the layout mainly affects navigation and organisation, not coverage visibility.
- **TODO:** —

## 2026-12-10 — `onAddLocation` payload & who builds `SavedLocation`

- **Did:** Defined the payload of `onAddLocation` and where the full `SavedLocation` is constructed. No code written yet.
- **Options considered:** Pass the whole search result vs only the fields needed; build `SavedLocation` in `SearchResult` vs in `useSavedLocations`.
- **Decision & justification:** Pass an `AddLocationInput` (name, latitude, longitude, units, weather) rather than the whole search result: "only the data required to create a saved location, together with the selected units." `useSavedLocations` builds the full `SavedLocation` (generated `id`, `status: 'success'` because weather is already present), so `SearchResult` doesn't need to know the stored shape.
- **Concepts explained:** —
- **TODO:** The draft `AddLocationInput.weather.fetchedAt` is a `string`, but `SavedLocation` requires a `number`; consider deriving the input type from `SavedLocation` instead of re-declaring the fields; decide where `crypto.randomUUID()` is called if the update logic must stay pure.

## 2026-12-10 — Temperature units: round trip resolved

- **Did:** Resolved the °F → °C → °F tension logged earlier.
- **Options considered:** Follow Feature 3 literally (request in the selected units) vs always request °C and convert only at render.
- **Decision & justification:** Follow the explicit Feature 3 requirement: request in the selected units, then normalize to °C for storage without rounding (68.3 °F → ≈20.1666667 °C → ≈68.3 °F). "We only round when displaying the value. This avoids unnecessary precision loss"; tiny floating-point differences won't affect the displayed value.
- **Concepts explained:** Floating-point round-trip error; rounding at the display boundary only.
- **TODO:** —

## 2026-12-10 — Deriving `AddLocationInput` & generating ids outside the update logic

- **Did:** Revised the `onAddLocation` payload type and decided where ids are generated. No code written yet.
- **Options considered:** Re-declare the fields vs derive from `SavedLocation` with a utility type (`Pick` / `Omit`); generate the id inside the update logic vs before it.
- **Decision & justification:** Define `AddLocationInput` with `Omit<SavedLocation, …>` — "we should derive it from `SavedLocation` instead of duplicating its fields" (this also fixes the `fetchedAt` type mismatch). Generate the id with `crypto.randomUUID()` in `useSavedLocations` before the update, because "`crypto.randomUUID()` is non-deterministic. Calling it inside a reducer would make the reducer impure and harder to test."
- **Concepts explained:** Pure functions and determinism; TypeScript utility types (`Pick`, `Omit`).
- **TODO:** Which keys to omit; `weather` is optional on `SavedLocation` but should be required on add. The student's wording ("before dispatching the action") assumes `useReducer`, but that decision is still formally Deferred.

## 2026-12-10 — `useState` vs `useReducer`: decided

- **Did:** Settled the decision deferred earlier and listed the collection's transitions. No code written yet.
- **Options considered:** `useState` vs `useReducer` for `SavedLocation[]` plus the per-item fetch lifecycle. Criteria: consistency of add/remove/refetch, expressing the per-item `idle → loading → success/error` lifecycle, unit-testing the update logic in isolation. Reading: `docs/hooks.md` → _Basic Hooks_ / _Advanced Hooks_.
- **Decision & justification:** `useReducer`, with actions `ADD_LOCATION`, `REMOVE_LOCATION`, `FETCH_START`, `FETCH_SUCCESS`, `FETCH_ERROR`: "these are multiple related state transitions, several of which update individual items within a collection. A reducer centralizes those transitions in one predictable, pure and independently testable function."
- **Concepts explained:** Mapping a transition list onto reducer actions.
- **TODO:** Check whether the list is complete (e.g. an item persisted as `loading` across a reload).

## 2026-12-10 — `AddLocationInput` field ownership

- **Did:** Assigned each `SavedLocation` field to the caller or to `useSavedLocations`. No code written yet.
- **Options considered:** For each field: does the caller supply it, or does the hook set it?
- **Decision & justification:** Caller supplies `name`, `latitude`, `longitude`, `units`, `weather`; `useSavedLocations` sets `id`, `status`, `error`. The type omits `id | status | error | weather` from `SavedLocation`, then intersects with `{ weather: NonNullable<SavedLocation['weather']> }`, so `weather` becomes required — "this preserves the original types, including `fetchedAt: number`, without duplicating them."
- **Concepts explained:** `NonNullable<T>` and indexed access types (`SavedLocation['weather']`); intersection with `&`.
- **TODO:** The draft type is syntactically broken (`Omit<` is never closed, so `&` lands inside the key union); fix it when the type is written.

## 2026-12-10 — Tooling check (Feature 1)

- **Did:** Student ran the toolchain on the starter: `pnpm install` (up to date), `pnpm lint` (0 warnings, 0 errors), `pnpm format` (all files formatted), `pnpm test` (1/1 passing), `pnpm dev` (Vite serving on :5173).
- **Options considered:** —
- **Decision & justification:** — (verification only, no design choice)
- **Concepts explained:** —
- **TODO:** Stray `package-lock.json` in a pnpm-only repo; `setupFiles` (`./vitest.setup.ts`) vs planned `src/test/setup.ts`; the starter's colocated `src/App.test.tsx` vs the chosen `src/test/` layout; coverage treatment of non-`*.test.*` helpers under `src/test/`; prove the Husky pre-commit hook fires.

## 2026-12-10 — Stray `package-lock.json`

- **Did:** Student identified the cause (they ran `npm install` in a pnpm project) and chose how to handle the file.
- **Options considered:** Delete the file only vs delete it and add it to `.gitignore`. Criteria: whether `git status` should surface a wrong-package-manager mistake or hide it, and whether either option fixes the cause.
- **Decision & justification:** Delete `package-lock.json` and leave `.gitignore` unchanged: "I want git status to show an accidental npm lockfile because it helps detect when someone uses the wrong package manager. Ignoring it would hide the symptom without fixing the cause." The fix is to use pnpm and rely on the existing `preinstall` guard. `pnpm-lock.yaml` stays committed "because it ensures that everyone installing the project gets the same dependency versions."
- **Concepts explained:** The purpose of a committed lockfile (reproducible installs); `.gitignore` already present in the starter.
- **TODO:** Student to delete the file.

## 2026-12-10 — Aligning the starter with the `src/test/` layout

- **Did:** Planned how to move the starter's test files into the chosen separate test tree. Not applied yet.
- **Options considered:** Keep the starter's root `vitest.setup.ts` and colocated `src/App.test.tsx` vs move both into `src/test/`.
- **Decision & justification:** Move `vitest.setup.ts` → `src/test/setup.ts` and point `setupFiles` at it, because "we should have one setup file, not two". Move `src/App.test.tsx` into `src/test/` so the starter matches the separate-tree choice.
- **Concepts explained:** —
- **TODO:** `tsconfig.json` `include` also lists `vitest.setup.ts`; the proposed `src/test/components/App.test.tsx` doesn't mirror the planned `src/app/App.tsx`; relative imports in the moved test; `src/test/setup.ts` is not a `*.test.*` file, so the current coverage `exclude` would count it.

## 2026-12-10 — Coverage exclude for `src/test/`

- **Did:** Decided how test-support files are treated in coverage. Not applied yet.
- **Options considered:** Rely on the existing `**/*.test.{ts,tsx}` pattern vs also exclude the whole test directory.
- **Decision & justification:** Add `'src/test/**'` to `coverage.exclude`, because helper files like `setup.ts`, `mocks/weatherData.ts` and `utils/renderWithProviders.tsx` "aren't named `*.test.ts` or `*.test.tsx`. They could therefore be included in the coverage report and potentially lower the coverage percentage."
- **Concepts explained:** Coverage include/exclude globs measure product code, not test support code.
- **TODO:** The draft `exclude` lists only two entries; keep the starter's existing ones (`src/main.tsx`, `src/vite-env.d.ts`, `**/*.config.*`). Earlier open items: `tsconfig.json` include, mirror path for `App.test.tsx`, the moved test's import path.

## 2026-12-10 — End of session: decision points status

- **Did:** Planning session only, with no feature code written. The component sketch, state ownership and data flow are agreed; the tooling is verified.
- **Options considered:** Reconciled the task's decision points against this log.
- **Decision & justification:**
  - `useState` vs `useReducer`: decided (`useReducer`, see entry above).
  - Custom-hook boundary: decided (`useWeatherSearch`, `useSavedLocations`, plus `useLocalStorage`).
  - `useEffect` correctness: placement decided; edge cases open (repeat submit of the same query, persisted `loading` after reload, abort on remove, StrictMode double-run).
  - Error Boundary design: placement decided; fallback, recovery/reset and logging open.
  - Testing strategy (what to test, user-visible behavior vs implementation detail, how to mock the network): Unresolved (not student's call). Only file location was covered this session; the rest was not yet asked.
- **Concepts explained:** —
- **TODO (next session):** Delete `package-lock.json` (still present); apply the `src/test/` migration (setup file, `tsconfig.json` include, `App.test.tsx` mirror path + import, coverage `exclude` keeping existing entries) and verify with `pnpm test` / `pnpm coverage`; prove the Husky pre-commit hook fires; then Feature 2, starting with the two `useState` calls in `WeatherSearch`.

## 2026-12-11 — Test migration, part 1

- **Did:** Student deleted `package-lock.json` and moved `src/App.test.tsx` → `src/test/app/App.test.tsx`, updating the import to `../../App`. `pnpm test` passes (1/1); `pnpm coverage` reports 100% on `App.tsx`.
- **Options considered:** — (applying earlier decisions)
- **Decision & justification:** Test path `src/test/app/` mirrors the planned `src/app/App.tsx` location, per the earlier decision to keep a separate test tree.
- **Concepts explained:** —
- **TODO:** `App.tsx` still lives at `src/App.tsx`, so the import will change when it moves to `src/app/`; setup file not yet moved (`vitest.setup.ts`, `setupFiles`, `tsconfig.json` include); `src/test/**` not yet in coverage `exclude`; a test failure appeared before the passing run (cause not yet discussed).

## 2026-12-11 — Test migration, part 2

- **Did:** Student moved `vitest.setup.ts` → `src/test/setup.ts`, pointed `setupFiles` at it, removed the now-redundant `vitest.setup.ts` entry from `tsconfig.json` `include` (`"src"` covers it), and appended `'src/test/**'` to coverage `exclude` while keeping the existing entries. Reviewed the diff: all four changes are correct. `pnpm test` and `pnpm coverage` pass (100% on `App.tsx`).
- **Options considered:** — (applying earlier decisions)
- **Decision & justification:** As logged in "Aligning the starter with the `src/test/` layout" and "Coverage exclude for `src/test/`".
- **Concepts explained:** —
- **TODO:** Confirm `pnpm format` and `pnpm lint` pass after the config edits (the longer `exclude` line may need reformatting); stronger reason for excluding `src/test/**`; cause of the earlier test failure; prove the Husky pre-commit hook fires.

## 2026-12-11 — Coverage exclude: refined justification

- **Did:** The student restated the reason for excluding `src/test/**`. They also explained the earlier test failure as a typo, since fixed.
- **Options considered:** —
- **Decision & justification:** "Code coverage should measure how thoroughly our application code is tested, not how much of our testing infrastructure gets executed." Setup, mocks and render helpers "are not part of the application functionality"; including them "would distort the coverage metrics."
- **Concepts explained:** —
- **TODO:** Confirm `pnpm format` / `pnpm lint` after the config edits; prove the Husky pre-commit hook fires.

## 2026-12-11 — Planning the Husky pre-commit check

- **Did:** After the config edits, `pnpm format` and `pnpm lint` are clean. The student read `.husky/pre-commit` (`pnpm verify:harness`, `pnpm lint`, `pnpm format`), correctly read `git status` columns (index vs working tree; `R` / `RM` = staged renames), and planned a throwaway mis-format of `App.tsx` to prove the hook blocks a commit.
- **Options considered:** Clearing the already-staged renames before the experiment: (A) unstage with `git restore --staged`, or (B) commit the finished migration first as its own commit, which also shows the hook passing. Criteria: a clean index with the least fiddling, whether the migration deserves its own commit, and the strength of evidence (fail only vs pass then fail).
- **Decision & justification:** Option B, commit the migration first "as a separate, meaningful change", with the message `test: reorganize test structure and setup`.
- **Concepts explained:** Git status columns (index vs working tree); staged renames; scoping a commit to one change.
- **TODO:** Decide which files belong in the migration commit; open question: does `oxfmt --check .` check staged content or the working tree?

## 2026-12-11 — Husky pre-commit: passing run

- **Did:** Student made two scoped commits. `d7bdb8b test: reorganize test structure and setup` contains both renames (including the import fix), `vite.config.ts` and `tsconfig.json`. `d106219 docs: update decision log` contains only `CHANGELOG.md`. The pre-commit hook ran `verify:harness`, `lint` and `format`; all passed and the commits were created. Working tree clean afterwards.
- **Options considered:** Include `CHANGELOG.md` in the migration commit vs commit it separately.
- **Decision & justification:** Separate `docs:` commit for the decision log. Declined by student: no one-line reason given yet.
- **Concepts explained:** —
- **TODO:** Run the failure half (deliberate mis-format → expect the hook to block the commit); answer whether `oxfmt --check .` reads staged content or the working tree; give a reason for the separate log commit.

## 2026-12-11 — Husky pre-commit: failing run (Feature 1 verified)

- **Did:** Student deliberately mis-formatted `src/App.tsx`, staged only that file, and attempted a commit. `verify:harness` and `lint` passed; `oxfmt --check .` reported "Format issues found" in `src/App.tsx`; Husky reported `pre-commit script failed (code 1)`. No commit was created (`HEAD` still `d106219`). This matches the student's prediction. Together with the passing run, this proves the hook gates commits on lint and format.
- **Options considered:** —
- **Decision & justification:** — (verification of an earlier plan)
- **Concepts explained:** A non-zero exit code from any hook command aborts the commit.
- **TODO:** Clean up (unstage and restore `src/App.tsx`); staged vs working-tree question still open.

## 2026-12-11 — Feature 2: search state, submission & units control

- **Did:** Cleanup done (`src/App.tsx` restored, index clean). Planned `WeatherSearch` state and controls, and the move of `App.tsx` to `src/app/`. No code written yet.
- **Options considered:** State names, types and initial values. Submission: `<form onSubmit>` vs `<button onClick>` (Enter key, default browser behavior, `userEvent` testing, screen readers). Units control: `<select>` vs radio buttons (number of options, visibility, role-based queries, controlled props/events). Reading: `docs/hooks.md` → _Basic Hooks_ (`useState`) and the React docs on controlled inputs.
- **Decision & justification:**
  - `searchText: string = ''`, because "the search input should be empty when the application loads". `units: Units = 'metric'`, because "Celsius is a sensible default for this application".
  - `Units` lives in `src/types/weather.types.ts` and both features import it, which "avoids duplicating the type and prevents one feature from depending on another feature's internal types."
  - `<form onSubmit>` with `event.preventDefault()`: "A form provides native browser behavior, supports pressing Enter, is accessible to screen readers and can be tested naturally with `userEvent`."
  - Radio buttons in a `<fieldset>` + `<legend>`, controlled via `checked` / `onChange`: "There are only two options, and displaying both at once makes the current selection and available alternatives immediately visible."
  - Move `App.tsx` → `src/app/App.tsx`, updating imports in `src/main.tsx` and `src/test/app/App.test.tsx`, so that the test tree keeps mirroring the source.
- **Concepts explained:** Controlled inputs; narrowing a state type with a string-literal union.
- **TODO:** What happens on submit with empty or whitespace-only text; what `onSubmit` does before the fetch layer (Feature 3) exists.

## 2026-12-11 — Feature 2: first implementation (review)

- **Did:** Student moved `App.tsx` → `src/app/App.tsx` and fixed imports in `main.tsx` and `src/test/app/App.test.tsx`; added `Units` to `src/types/weather.types.ts`; wrote `WeatherSearch` (controlled text input with `required`, controlled radio `fieldset`, `<form onSubmit>` with `preventDefault`, a temporary `console.log` on submit); rendered it in an `App` layout with search and results areas. Checks: `pnpm format` ✅, `pnpm test` ✅, `pnpm lint` ⚠️ one warning (`max-lines-per-function`: `WeatherSearch` is 57 lines, max 50).
- **Options considered:** Review raised: the lint warning; nested `<section>` (in `App` and in `WeatherSearch`); the temporary `console.log` vs "console stays clean"; `required` handles empty but not whitespace-only input; radio labels ("Celsius (°C)" / "Fahrenheit (°F)") no longer match the planned `/metric/i` test query; the explicit `useState<string>` generic.
- **Decision & justification:** Pending student response.
- **Concepts explained:** —
- **TODO:** Make lint clean; resolve the review points above.

## 2026-12-11 — Feature 2: review fixes

- **Did:** Extracted `UnitsSelector` (`src/features/weather-search/UnitsSelector.tsx`, props `units` + `onUnitsChange`). Added a `trim()` guard so whitespace-only input doesn't search. Removed the duplicate `<section>` wrapper from `App` (`WeatherSearch` keeps `section.search-area`). Dropped the explicit `useState<string>` generic. Checks: `pnpm lint` ✅ (warning gone), `pnpm test` ✅, `pnpm format` ❌ (`src/app/App.tsx` indentation).
- **Options considered:** For the `max-lines-per-function` warning: (A) extract the units fieldset, (B) extract the text input, (C) compress the JSX. Criteria: a clear single responsibility with few props, state ownership after the split, testability, and fixing the cause vs the number.
- **Decision & justification:** Option A: "The units selector has a clear responsibility and only needs two props: the current units and an onChange callback. Extracting it makes the component easier to reuse and test while keeping state ownership in `WeatherSearch`." Test queries change to `/celsius/i` and `/fahrenheit/i` to match the visible labels.
- **Concepts explained:** Controlled child component (state in the parent, value + callback via props).
- **TODO:** Fix formatting in `App.tsx`; the temporary `console.log` vs the clean-console requirement; feedback for whitespace-only submits (it currently returns silently); why `<Units>` needs an explicit generic but `''` doesn't.

## 2026-12-11 — Feature 2 committed

- **Did:** Student fixed `App.tsx` formatting with `pnpm format:fix`. Committed `7f3bdca feat: add weather search form and units selector` (6 files; commit message chosen by the student, commit run by the assistant at their request). The pre-commit hook passed (harness, lint, format).
- **Options considered:** —
- **Decision & justification:** — (commit of earlier decisions)
- **Concepts explained:** `format` (check) vs `format:fix` (write).
- **TODO:** Open questions from the review (`console.log`, whitespace feedback, `useState` inference); next up is Feature 3 (fetch, loading, error).

## 2026-12-11 — Feature 2 review: open questions answered

- **Did:** Student answered the remaining review questions. No code changed.
- **Options considered:** Whitespace-only submit: silent return vs visible feedback.
- **Decision & justification:**
  - The `console.log` is removed in Feature 3 and "replaced by the actual search flow using `useWeatherSearch`."
  - Whitespace-only input shows a human-readable error message and makes no API request, because "the `required` HTML attribute only checks whether the input is empty, so a string containing spaces can still pass validation."
  - `useState('')` infers `string`. `useState<Units>('metric')` "explicitly restrict[s] the state to the `Units` union"; without it the type widens to `string`, "allowing unsupported values such as `'kelvin'`."
- **Concepts explained:** Literal-type widening in `useState` inference.
- **TODO:** Implement the whitespace error message; Feature 3 starts with the Open-Meteo flow (geocoding → forecast).

## 2026-12-11 — Feature 3: Open-Meteo request flow (research)

- **Did:** Student researched the Open-Meteo docs. One search takes two sequential requests: (1) the Geocoding API `geocoding-api.open-meteo.com/v1/search?name=…&count=1` → `name`, `latitude`, `longitude`, `country`; (2) the Forecast API `api.open-meteo.com/v1/forecast?latitude=…&longitude=…&current=temperature_2m,weather_code&temperature_unit=…&timezone=auto`. No code written yet.
- **Options considered:** —
- **Decision & justification:** A missing city is detected as a successful response with no `results` field or an empty list, not as an HTTP error ("HTTP 400 is for invalid request parameters"), so both cases are checked and treated as "City not found".
- **Concepts explained:** —
- **TODO:** HTTP errors (`fetch` resolves on 4xx/5xx); typing `response.json()` without `any`; the shape of the `weatherApi.ts` API (separate geocode/forecast functions vs one combined call) and how refetch reuses it; passing an `AbortSignal` through the service.

## 2026-12-11 — Feature 3: `weatherApi.ts` design

- **Did:** Decided HTTP error handling, JSON typing, the service's public functions, and abort signal flow. No code written yet.
- **Options considered:** (1) Detecting HTTP failures given that `fetch` resolves on 4xx/5xx. (2) Typing JSON: type assertion (`as T`) vs `unknown` + type guards. Criteria: runtime safety if the shape changes, code cost, trust in a public API. (3) One combined `searchWeather` vs two functions combined in the hook. Criteria: refetch reuse (it already has coordinates), mocking in tests.
- **Decision & justification:**
  - Check `response.ok` and throw on failure, "because `fetch` doesn't handle HTTP errors automatically."
  - `unknown` + type guards, "because runtime validation makes the application safer when consuming external API data."
  - Option B: `geocodeCity(name, signal)` and `fetchCurrentWeather(latitude, longitude, units, signal)`. Reason given implicitly in the student's signal plan: a search calls both, while "for an individual saved-location refetch, it is passed only to the weather request." Student to confirm in one line.
  - The hook's `AbortSignal` is passed into each `fetch(url, { signal })`, so the hook can cancel "when the component unmounts or a newer search replaces an older one."
- **Concepts explained:** `fetch` rejects only on network failure; `AbortSignal` must reach `fetch` to cancel the request.
- **TODO:** `HTTP error: 500` is not human-readable, so decide where technical errors become user messages; handle `AbortError` (abort is not a user-facing error and must not update state); decide which fields the type guards check.

## 2026-12-11 — Feature 3: `weatherApi.ts` first implementation (review)

- **Did:** Student wrote `src/services/weatherApi.ts`: a shared `fetchJson` (checks `response.ok`, returns `unknown`); type guards `isRecord`, `isGeocodingResponse`, `isGeocodedCity`, `isForecastResponse`; `geocodeCity(name, signal)` → `GeocodedCity`; `fetchCurrentWeather(lat, lon, units, signal)` → `Weather` (requests in the selected units, normalizes to °C). Also a `WeatherApiError` class with codes `HTTP_ERROR | INVALID_RESPONSE | CITY_NOT_FOUND`, and a shared `Weather` type in `weather.types.ts`. Checks: lint ✅, format ✅, tests ✅, `pnpm build` ❌ (TS1294: constructor parameter properties are not allowed under `erasableSyntaxOnly`).
- **Options considered:** Review raised: the build error; the °F→°C conversion inline instead of in the planned `utils/temperature.ts`; whether error codes are where technical errors become user messages (and where that mapping lives); `Date.now()` in `fetchCurrentWeather` and deterministic tests; mixed URL-building styles.
- **Decision & justification:** See next entry.
- **Concepts explained:** `erasableSyntaxOnly`: TypeScript syntax that emits runtime code (parameter properties, enums, namespaces) is disallowed so that types can be stripped without transformation; lint/format don't catch type errors, `tsc` does.
- **TODO:** Fix the build; resolve the review points.

## 2026-12-11 — Feature 3: `weatherApi.ts` review decisions

- **Did:** Student rewrote `WeatherApiError` with declared fields assigned in the constructor (no parameter properties); added `src/utils/temperature.ts` (`fahrenheitToCelsius`, `celsiusToFahrenheit`) and used it in `fetchCurrentWeather`; switched `geocodeCity` to `new URL()`. Checks: lint ✅; format ❌ (`weatherApi.ts`, `temperature.ts`); build ❌ (TS2345 at `weatherApi.ts:88`: a `URL` is passed where `fetchJson` expects `string`). The TS1294 error is gone.
- **Options considered:** Build fix: (A) keep the class with declared fields vs (B) drop the class for a plain error carrying a code. Criteria: how the hook identifies the error in `catch`, readability. Error-message mapping: hook vs component.
- **Decision & justification:**
  - Two API functions (confirmed): "saved locations already have coordinates, so refetch only needs to call `fetchCurrentWeather()` without repeating the geocoding request."
  - Option A, keep the class: "`useWeatherSearch` [must] clearly distinguish errors from our API from regular errors and `AbortError`. A class with an `instanceof` check for `WeatherApiError` and a `code` field works well for this."
  - Codes → user messages in `useWeatherSearch`: "The hook manages the search and its states, so it should convert technical errors into user-friendly messages. The component should not be aware of `WeatherApiError` or its codes."
  - Conversions live in `utils/temperature.ts` (both directions).
  - `Date.now()` in tests: `vi.useFakeTimers()` + `vi.setSystemTime(fixedDate)` in `beforeEach`, `vi.useRealTimers()` in `afterEach`.
  - One URL style: `new URL()`.
- **Concepts explained:** Fake timers for deterministic time in tests.
- **TODO:** Fix the formatting (4-space indentation) and the `URL` vs `string` type error; re-run `pnpm build`.

## 2026-12-11 — Feature 3: API service committed

- **Did:** Student fixed the formatting and the `URL`/`string` type error. All four checks pass (lint, format, test, build). Committed `65749aa feat: add Open-Meteo weather API service` (`weatherApi.ts`, `weather.types.ts`, `utils/temperature.ts`; message chosen by the student, commit run by the assistant at their request). The pre-commit hook passed.
- **Options considered:** —
- **Decision & justification:** — (commit of earlier decisions)
- **Concepts explained:** `pnpm build` (`tsc`) catches type errors that lint and format don't.
- **TODO:** Next: `useWeatherSearch` (search state, effect with `AbortController`, `AbortError` handling, code → message mapping), then loading/error UI and removing the `console.log`.

## 2026-12-12 — Feature 3/6: `useWeatherSearch` design

- **Did:** Designed the search hook. No code written yet. (Decision log committed as `86da0c1`.)
- **Options considered:** Hook return shape; what triggers the effect; separate `useState` calls vs one state object for result/loading/error; `catch` handling per error kind; effect cleanup. Reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`).
- **Decision & justification:**
  - Result type `WeatherSearchResult = { name, latitude, longitude, weather: Weather }`.
  - Submit calls `search(city, units)`, which sets a `searchRequest` state; the effect depends on `[searchRequest]` and returns early when it is empty. Re-submitting the same city refetches, "because maybe the user want[s] to take updated information about the weather."
  - One state object `{ result, isLoading, error }`, because "these three values are interrelated. When a new search begins, we simultaneously clear the old result and the error, and enable the loading indicator."
  - `catch`: `AbortError` → return silently (no message). `WeatherApiError` by code: `CITY_NOT_FOUND` → "City not found. Check the spelling and try again."; `HTTP_ERROR` → "Couldn't load the weather. Please try again."; `INVALID_RESPONSE` → "Unexpected response from the weather service." Any other error → a generic message.
  - Cleanup: an `AbortController` is created inside the effect, its `signal` is passed to the API calls, and cleanup calls `controller.abort()`.
- **Concepts explained:** —
- **TODO:** Full return type (state + `search`); the type of `searchRequest`, and why re-submitting the same city only refetches if it is a new object reference; the text of the generic message; whether `{ result, isLoading, error }` can represent impossible combinations; where whitespace validation lives (component vs hook).

## 2026-12-12 — Feature 3/6: `useWeatherSearch` first implementation (review)

- **Did:** Student wrote `useWeatherSearch` (`searchRequest` object state drives the effect; one `{ result, isLoading, error }` state; `AbortController` per run, `signal.aborted` checks after each await, `isAbortError` guard, cleanup `controller.abort()`; `getErrorMessage` maps `WeatherApiError` codes, `TypeError` → connection message, otherwise "Something went wrong. Please try again."; whitespace validation in the hook → "Please enter a city name."; returns `{ ...state, search }`). Added `SearchResult` (loading `role="status"`, error `role="alert"`, temperature converted for display with `toFixed(1)`, empty-state hint). Removed the `console.log` and the placeholder results section from `App`. Checks: format ✅, test ✅, build ✅, lint ❌ (error `jsx-a11y(prefer-tag-over-role)` on `role="status"`; `max-lines-per-function` warnings on the hook (88) and the effect callback (52)).
- **Options considered:** Review raised: the lint failures; `SearchResult` rendered inside the `<form>` (button default `type="submit"` once Add exists; nested sections; results no longer a separate area from search); `TypeError` also covers programming bugs, not only network failures; the impossible-state question still unanswered.
- **Decision & justification:** See next entry.
- **Concepts explained:** New object per submit → `Object.is` sees a new dependency → the effect reruns (same-city refetch works).
- **TODO:** Make lint clean; resolve the review points above.

## 2026-12-12 — Feature 3/6: `useWeatherSearch` review fixes

- **Did:** Student refactored the hook. `loadSearchResult(request, signal)` (geocode → forecast → result, no React), `startSearch` (validation + state reset) and `executeSearch` (try/catch + abort checks) moved outside the hook, so the effect only creates the controller, calls `executeSearch`, and aborts in cleanup. Replaced `{ result, isLoading, error }` with a discriminated union `SearchState` (`idle | loading | success | error`). Removed the `TypeError` → "check your connection" branch. Loading message uses `<output>`. `SearchResult` now renders outside the `<form>`, as a sibling results area next to the search section. All four checks pass (lint, format, test, build).
- **Options considered:** Hook length: (A) extract the async sequence outside the hook, (B) extract `search`, (C) compress code. Criteria: React-free parts, testing without `renderHook`, fixing the cause. Also: boolean fields vs a `status` union; keeping vs dropping the `TypeError` message; `role="status"` vs `<output>`; results inside vs outside the form.
- **Decision & justification:** Declined by student. Applied option A (plus extracting `startSearch`), a `status` union, dropping the `TypeError` branch, `<output>`, and results outside the form, but gave no one-line reasons. Justification still owed.
- **Concepts explained:** Discriminated unions make impossible states unrepresentable; `<output>` has the implicit `status` role.
- **TODO:** Reasons for the choices above; `SearchResult` receives the whole hook return (including `search`) where only state is needed; the raw weather code is shown instead of a readable description.

## 2026-12-12 — Feature 3 committed

- **Did:** Committed `4dd8564 feat: add weather search hook with loading and error states` (`App.tsx`, `SearchResult.tsx`, `WeatherSearch.tsx`, `useWeatherSearch.ts`). The commit was run by the assistant at the student's request; the student gave no message this time, so the assistant wrote it. The pre-commit hook passed.
- **Options considered:** —
- **Decision & justification:** — (commit of earlier work)
- **Concepts explained:** —
- **TODO:** Feature 4: action types and a pure reducer for saved locations; reasons still owed from the previous entry.

## 2026-12-12 — `useWeatherSearch` refactor: justifications provided

- **Did:** The student supplied the reasons owed in "`useWeatherSearch` review fixes".
- **Options considered:** As in that entry.
- **Decision & justification:**
  - Extracting the async sequence: "it contains no React logic and can be tested independently without `renderHook`, keeping the hook focused on state management and lifecycle."
  - Discriminated union: "search states are mutually exclusive. It prevents impossible combinations, such as loading and error being active simultaneously, and allows TypeScript to narrow the available data based on the status."
  - Dropping the `TypeError` branch: "it can represent both network failures and programming bugs. Showing a connection error for an internal bug would be misleading." Plan: a dedicated `NETWORK_ERROR` code for actual fetch failures, and a generic message for unexpected errors.
- **Concepts explained:** —
- **TODO:** Implement `NETWORK_ERROR` without turning an `AbortError` into a network error; Feature 4 design questions (action payloads, per-case updates, removed-id/duplicate edge cases, persisted `loading`, immutable array updates).

## 2026-12-12 — Feature 4: saved-locations reducer design

- **Did:** Designed the types, action union and per-action rules for the saved-locations reducer. No code written yet.
- **Options considered:** Action payloads; per-case field updates; behavior for actions on a removed id; duplicate policy and where it is enforced; restoring a persisted `loading` status; immutable array operations. Reading: `docs/hooks.md` → _Advanced Hooks_ (`useReducer`).
- **Decision & justification:**
  - Types live in `src/features/saved-locations/savedLocations.types.ts`: `SavedLocation` (matching the spec), `AddLocationPayload` (derived with `Omit` + required `weather`, `status: 'success'`, because "we only add a city after a successful search"), and `SavedLocationsAction` as a discriminated union: `ADD_LOCATION` (payload), `REMOVE_LOCATION` / `FETCH_START` (id), `FETCH_SUCCESS` (`{ id, weather }`), `FETCH_ERROR` (`{ id, error }`).
  - Per-action rules: ADD → `success` with initial weather; REMOVE → item removed; FETCH_START → `loading`, keep old weather, clear error; FETCH_SUCCESS → `success`, new weather, clear error; FETCH_ERROR → `error`, keep old weather, set error. Old weather is kept so that "the user can still see the last successfully fetched weather, alongside the error message", rather than "making the card empty."
  - FETCH_SUCCESS / FETCH_ERROR for a missing id return the state unchanged: "we must not recreate the deleted location."
  - Duplicates are disallowed regardless of units, identified by latitude + longitude. "The reducer should enforce this invariant because it is responsible for maintaining the collection"; the hook may also check, to give friendly feedback.
  - On hydration from `localStorage`, `loading` → `idle`, because "the previous network request no longer exists after a page reload." This lives in the persistence/hydration layer, not the reducer.
  - Immutability: add with `[...state, item]`, remove with `filter()`, update with `map()`; never `push`, `splice` or direct assignment.
- **Concepts explained:** —
- **TODO:** Who sets `status: 'success'` on add (payload vs reducer); how `AddLocationPayload` (with `id`) relates to the earlier `AddLocationInput` (without `id`); where exactly hydration normalization runs, given that `useLocalStorage` is generic (e.g. `useReducer`'s lazy init argument); `NETWORK_ERROR` vs `AbortError` still open; item 6 left blank.

## 2026-12-12 — Feature 4: reducer implementation (review)

- **Did:** Student wrote `savedLocations.types.ts` (as designed) and `savedLocations.reducer.ts`: one exhaustive `switch` over the action union, with helpers `addLocation` (duplicate check by latitude + longitude, returns the same state reference on a duplicate), `removeLocation` and `updateLocation` (both return the same reference when the id is missing; otherwise `filter` / `map`), and `clearError` (copies, then deletes `error` on the copy). All four checks pass (lint, format, test, build). Reviewed: pure, immutable, and matches every rule in the design entry.
- **Options considered:** —
- **Decision & justification:** — (implements the logged design)
- **Concepts explained:** Returning the same state reference for a no-op lets React skip a re-render; an exhaustive `switch` over a discriminated union needs no `default`.
- **TODO:** Still unanswered: payload vs reducer setting `status: 'success'`; `AddLocationInput` vs `AddLocationPayload`. Not yet started: hydration normalization in `useSavedLocations`; `NETWORK_ERROR`; testing strategy (what to test, how to mock the network; Unresolved so far).

## 2026-12-12 — Feature 4 reducer committed

- **Did:** Committed `88e39c7 feat: add saved locations reducer and types`. The commit was run by the assistant at the student's request; the student gave no message, so the assistant wrote it. The pre-commit hook passed.
- **Options considered:** Testing strategy presented: when to write tests (now vs at the end), behavior vs implementation detail, and mocking the network (`vi.fn` / `vi.spyOn(globalThis, 'fetch')` vs MSW; criteria: setup cost, realism, reuse). Reading: `docs/README.md` → Vitest / RTL links.
- **Decision & justification:** Testing strategy: awaiting the student's choice.
- **Concepts explained:** —
- **TODO:** Testing strategy decision; payload `status` question; `useSavedLocations` with hydration; `NETWORK_ERROR`.

## 2026-12-12 — Testing strategy & `ADD_LOCATION` status

- **Did:** Decided the testing strategy (previously Unresolved) and who sets the initial status. No code changed yet.
- **Options considered:** Test timing (per piece now vs all at the end); behavior vs implementation detail; network mocking with `vi.spyOn(globalThis, 'fetch')` / `vi.fn()` vs MSW (criteria: setup cost, realism, reuse). Status on add: carried in the payload vs set by the reducer. Reading: `docs/README.md` → Vitest / RTL links.
- **Decision & justification:**
  - Write tests now, piece by piece, "making failures easier to isolate and preventing bugs from accumulating."
  - Behavior = "what the user can observe through interactions and the resulting UI, such as submitting a search and seeing weather or an error message"; not asserted: "how many times `useState` or `useEffect` was called."
  - Mock with `vi.spyOn` on `fetch`, because "it requires less setup and is sufficient for testing our two API endpoints, HTTP errors and network failures … without introducing an additional dependency." MSW "becomes more valuable when an application has many API integrations and needs shared network handlers across a large test suite."
  - The reducer assigns `status: 'success'` on `ADD_LOCATION`; the payload carries only the location data and id, "preventing callers from providing an inconsistent initial status."
- **Concepts explained:** —
- **TODO:** Remove `status` from `AddLocationPayload` and set it in `addLocation`; write the reducer tests first; restore spies between tests.

## 2026-12-12 — Feature 8: reducer tests (first pass, review)

- **Did:** Student split the payload types (`AddLocationInput` without `id`, `AddLocationPayload = AddLocationInput & { id }`, no `status`); `addLocation` now sets `status: 'success'` itself. Wrote `src/test/features/saved-locations/savedLocations.reducer.test.ts` with `makeLocation` / `makeAddLocationPayload` fixture helpers and 8 tests: add, append (existing item kept by reference), duplicate blocked (`toBe(state)`), remove, FETCH_START / SUCCESS / ERROR (status, error, weather preserved, original state unchanged), and missing id → same reference. Results: 9/9 tests pass; reducer coverage 96% statements / 87% branches, with line 22 uncovered. Global thresholds fail, as expected with only the reducer tested. Build ✅; format ❌ (4-space indent in the test file); lint ⚠️ `max-lines-per-function` on the `describe` callback (172 lines).
- **Options considered:** —
- **Decision & justification:** — (implements the logged testing strategy)
- **Concepts explained:** `toBe` (same reference) vs `toEqual` (same structure) for asserting no-op reducer cases.
- **TODO:** Cover `removeLocation` with a missing id (line 22); fix formatting; resolve the lint warning on long `describe` blocks; `AddLocationInput` is not exported, but `onAddLocation` will need it.

## 2026-12-12 — Lint override for test files

- **Did:** Student added an `overrides` entry in `.oxlintrc.json` that turns off `max-lines-per-function` for `**/*.test.ts` and `**/*.test.tsx`. Lint ✅, build ✅, 9/9 tests pass. Format still ❌ on the reducer test file; reducer line 22 still uncovered.
- **Options considered:** (A) split tests into nested `describe` blocks per action vs (B) relax the rule for test files via an oxlint override. Criteria: readability of the test output, whether the rule makes sense for test files, and defending a project-wide config change.
- **Decision & justification:** Option B. Declined by student: no reason given yet. Justification still owed.
- **Concepts explained:** Oxlint `overrides` scoped by file glob.
- **TODO:** Reason for B; fix formatting; add a test for `REMOVE_LOCATION` with a missing id.

## 2026-12-12 — Reducer tests: format fixed

- **Did:** Student fixed formatting in the reducer test file. Lint ✅, format ✅, build ✅, 9/9 tests pass. Still 9 tests: there's no `REMOVE_LOCATION` missing-id test yet, so reducer line 22 is still uncovered.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Add the missing-id remove test; reason for the lint override (option B) still owed; commit message from the student.

## 2026-12-12 — Lint override: justification provided

- **Did:** The student supplied the reason owed for option B (test-file override of `max-lines-per-function`).
- **Options considered:** As in "Lint override for test files".
- **Decision & justification:** "Large `describe` blocks are standard practice in tests. Grouping tests by scenarios makes them easier to understand. The 50-line limit is useful for production functions, but isn't always suitable for test suites. The rest of Oxlint's rules will continue to apply: typing, potential errors, unused variables, and so on."
- **Concepts explained:** —
- **TODO:** Missing-id remove test; commit message and split (lint config vs tests).

## 2026-12-12 — Reducer tests complete & committed

- **Did:** Student added the `REMOVE_LOCATION` missing-id test (10/10 tests pass). Reducer coverage: 100% statements / 93% branches; the one uncovered branch (line 37) is the `map` branch for a non-matching item. All checks pass. Committed in two commits, with messages and split chosen by the student: `82856b6 chore(oxlint): relax max-lines-per-function for test files` and `fa707b9 refactor(saved-locations): move success status assignment into reducer` (reducer, types, tests). Commits were run by the assistant at the student's request; the pre-commit hook passed.
- **Options considered:** One commit vs separate commits for the config change and the code/test change.
- **Decision & justification:** Two commits, separating the tooling change (`chore`) from the reducer change and its tests (`refactor`).
- **Concepts explained:** Conventional-commit prefixes (`chore`, `refactor`, `test`).
- **TODO:** Optional: a multi-item update test to cover line 37's branch. Next: `useSavedLocations` (hydration via `useReducer` init, `crypto.randomUUID()` before dispatch, `useLocalStorage`), `NETWORK_ERROR`.

## 2026-12-12 — Feature 4/5: `useLocalStorage` & `useSavedLocations` design

- **Did:** Designed the persistence hook and the saved-locations hook. No code written yet.
- **Options considered:** The `useLocalStorage` contract and handling of corrupt data; how `useReducer` and `useLocalStorage` cooperate (loading, normalizing, saving); the hook's return API; duplicate feedback. Reading: `docs/hooks.md` → _Custom Hooks_; the `useReducer` reference (`init`).
- **Decision & justification:**
  - `useLocalStorage<T>(key, initialValue): [T, Dispatch<SetStateAction<T>>]`, used as `useLocalStorage<SavedLocation[]>('saved-locations', [])`. Invalid JSON is removed from storage "so that the next time the app runs, it won't try to read the same invalid JSON again."
  - Flow: `useLocalStorage` reads the stored data → `useReducer` + `init` normalizes it (`loading` → `idle`) → the reducer is "the single source of truth" → a `useEffect` syncs changes back to `localStorage`.
  - Return: `{ locations, addLocation(input: AddLocationInput), removeLocation(id), refetchLocation(id) }`.
  - Duplicates: `addLocation` returns `true` if added and `false` if the location already exists; "the component decides whether to display a message."
- **Concepts explained:** —
- **TODO:** With a `useState`-style `useLocalStorage` plus `useReducer`, the list lives in two React states; decide whether that's intended. The refetch flow (card effect reports success/failure) has no function in the return API to dispatch `FETCH_SUCCESS` / `FETCH_ERROR`. Valid JSON with the wrong shape (shape validation on load). How `addLocation` computes its boolean, given that the reducer can't return values.

## 2026-12-12 — Feature 4/5: persistence contract, refetch reporting, stored-data validation

- **Did:** Resolved the open questions from the previous entry. No code written yet.
- **Options considered:** `useLocalStorage` contract: (A) `useState`-style `[value, setValue]`, mirroring the reducer, vs (B) read once + a save function, holding no React state. Criteria: single source of truth, reuse, re-renders, testability. Refetch reporting: extend the hook API vs move the fetch effect into `useSavedLocations`.
- **Decision & justification:**
  - Option B: "the hook reads the data during initialization and provides a function for saving it. It does not store React state itself", which keeps the reducer as the only state.
  - Keep the fetch in the card, "each card manages its own request and its lifecycle", and extend the API with `onFetchSuccess(id, weather)` / `onFetchError(id, error)`. Flow: Refetch → `refetchLocation` dispatches `FETCH_START` → the card's effect fetches → it reports back → the hook dispatches. Abort in cleanup "if a card is deleted or the request is no longer relevant."
  - Stored data is treated as `unknown` after `JSON.parse`; a `SavedLocation[]` type guard checks array, objects, field types, valid `units` / `status`, and optional `weather` / `error`. If invalid, return `initialValue` and delete the record: "the same principle of runtime validation … used for the API."
  - `addLocation` checks for a duplicate against the current `locations` before dispatching (generating the id with `crypto.randomUUID()`) and returns `false` / `true`; "the reducer retains its own duplicate check as an additional safeguard."
- **Concepts explained:** —
- **TODO:** The drafted signature `(value: T) => void` returns no stored value, so how does the caller read it? A generic `useLocalStorage<T>` can't know the `SavedLocation[]` guard, so how is validation passed in? Type name `WeatherData` vs the existing `Weather`.

## 2026-12-12 — Feature 4/5: `useLocalStorage`, guard, `useSavedLocations` (review)

- **Did:** Student wrote `src/hooks/useLocalStorage.ts` (generic; takes a `StorageValidator<T>` type-guard parameter; reads once via a lazy `useState` initializer into a snapshot; removes invalid data in an effect; returns `{ initialValue, save }` with a memoized `save`; storage failures are swallowed). Also `savedLocations.guard.ts` (`isSavedLocations` checks the array, every field, the `units` / `status` literals, the optional `weather` / `error`). And `useSavedLocations.ts` (`useReducer(reducer, initialValue, normalizeSavedLocations)`, an effect saving `locations`, `addLocation` with the duplicate check + `crypto.randomUUID()` returning a boolean, `removeLocation`, `refetchLocation`, `onFetchSuccess`, `onFetchError`, split into two helper hooks). All checks pass (lint, format, 10/10 tests, build). This resolves the open contract questions: the value is returned as `initialValue`, and validation is passed in by the caller.
- **Options considered:** Review asked the student to explain key mechanics (lazy initializer, removal in an effect rather than during render, why `save` is memoized, the SSR / `JSON.stringify` → `undefined` branches, silent storage failures, a changed `key` not being re-read).
- **Decision & justification:** The student's explanations (in their words):
  - Lazy initializer: "we don't read and parse localStorage on every render … not a setter, because useReducer owns all subsequent changes; updating this snapshot would create a second source of truth." StrictMode may call it twice, "that's why `readStoredValue` must not modify storage."
  - Removal in an effect: "React can repeat or abandon a render before committing it … deleting an entry is a mutation, so it belongs in an effect after the render commits."
  - `useCallback` on `save`: otherwise "the persistence effect … would run after every render and repeatedly serialize and write the same locations."
  - Defensive checks are kept for generic reuse (SSR / non-browser; `JSON.stringify(undefined)` → `undefined`); both branches need tests or they stay uncovered.
  - Silent storage failures "can mislead users into thinking their locations were saved"; the plan is an eventual non-blocking warning, via a boolean from `save` or an error callback.
  - `key` must remain stable for the hook's lifetime (the snapshot is read once while `save` follows `[key]`); not a practical risk here because `STORAGE_KEY` is a module constant, but it should be documented.
- **Concepts explained:** Lazy `useState` initializers; render purity vs effects; memoized callbacks as effect dependencies.
- **Committed (see next entries):** `ccfcf15 feat(saved-locations): add persisted locations hook` (message chosen by the student, commit run by the assistant at their request; the pre-commit hook passed).
- **TODO:** Superseded by the items below; tests for `useLocalStorage`, the guard and `useSavedLocations`; wire into `App` with `SavedLocations` / `SavedLocationCard`.

## 2026-12-12 — Feature 4: saved-locations UI wiring design

- **Did:** Designed how `App` connects `useSavedLocations` to the UI, the Add flow, the card's refetch effect, shared error messages and temperature formatting. Added `'NETWORK_ERROR'` to `WeatherApiErrorCode` (type only so far). No UI code written yet.
- **Options considered:** Props for `WeatherSearch` / `SavedLocations`; building `AddLocationInput`; where duplicate feedback lives; the card effect's dependencies; where shared error mapping lives; duplicated vs extracted temperature formatting.
- **Decision & justification:**
  - `WeatherSearch` gets `onAddLocation(location: AddLocationInput) => boolean`. `SavedLocations` gets `locations`, `onRemoveLocation`, `onRefetchLocation`, `onFetchSuccess`, `onFetchError`.
  - `SearchResult` builds `AddLocationInput` from `state.result` field by field, "because `AddLocationInput` describes exactly what the collection needs."
  - Duplicate feedback state lives in `WeatherSearch` (`true` → added confirmation, `false` → "This location is already saved."; cleared on a new search), passed to `SearchResult` as a prop. "This keeps the collection hook independent of UI messages."
  - Card effect depends on `[id, latitude, longitude, units, status, onFetchSuccess, onFetchError]` and returns early unless `status === 'loading'`: "`status` determines whether a request should start … id, coordinates and units identify the request … callback references are dependencies because the effect uses them."
  - Move `getErrorMessage` to `src/utils/weatherError.ts` as `getWeatherErrorMessage(error: unknown)`, shared by search and cards, which "prevents slightly different error messages from appearing in different parts of the application."
  - Extract `formatTemperature(tempC, units)` into `src/utils/temperature.ts`.
- **Concepts explained:** —
- **TODO:** `NETWORK_ERROR` is declared but never thrown or mapped. The `fetch` rejection must be wrapped in `fetchJson` without turning an `AbortError` into `NETWORK_ERROR` (still unanswered), plus a message in the shared mapper.

## 2026-12-12 — Step 1: `NETWORK_ERROR`, shared error mapper, `formatTemperature` (review)

- **Did:** Student wrapped `fetch` in `fetchJson`: on rejection it rethrows unchanged when `signal.aborted` or the error is an `AbortError`, and otherwise throws `WeatherApiError('NETWORK_ERROR', …)`. Moved the mapper to `src/utils/weatherError.ts` as `getWeatherErrorMessage` (adding a `NETWORK_ERROR` message) and used it in `useWeatherSearch`. Added `formatTemperature(tempC, units)` and used it in `SearchResult`. Wrote tests: `src/test/services/weatherApi.test.ts` (network error, abort preserved with an aborted signal and with an `AbortError` alone, using `vi.spyOn(globalThis, 'fetch')`), `src/test/utils/temperature.test.ts`, `src/test/utils/weatherError.test.ts` (`it.each` over all codes plus the generic case). All checks pass: lint, format, build, 23/23 tests. Global coverage is 56% statements; `weatherApi.ts` is at 38%.
- **Options considered:** —
- **Decision & justification:** — (implements logged decisions)
- **Concepts explained:** Rethrowing aborts before wrapping errors; `it.each` for table-driven tests.
- **TODO:** `isAbortError` is now duplicated (`weatherApi.ts` and `useWeatherSearch.ts`); new tests import from `vitest` explicitly while the reducer test relies on globals, so pick one style; `weatherApi.ts` happy-path / `HTTP_ERROR` / `INVALID_RESPONSE` / `CITY_NOT_FOUND` tests still to come; commit message from the student.

## 2026-12-12 — Step 1 committed

- **Did:** Student extracted `isAbortError` to `src/utils/isAbortError.ts` (used by `weatherApi.ts` and `useWeatherSearch.ts`) and removed explicit `vitest` imports from the new tests (relying on `globals: true`). All checks pass (lint, format, build, 23/23 tests). Committed `d27b608 feat(weather-api): add NETWORK_ERROR and shared error mapper` (9 files; message and single-commit choice by the student, commit run by the assistant at their request). The pre-commit hook passed.
- **Options considered:** Duplicated `isAbortError` vs a shared util; explicit `vitest` imports vs globals; one commit vs several.
- **Decision & justification:** Shared `src/utils/isAbortError.ts`; globals-only test style for consistency with the existing reducer test; one `feat` commit for this groundwork. Remaining `weatherApi.ts` tests go in a separate `test:` commit.
- **Concepts explained:** —
- **TODO:** `weatherApi.ts` tests (happy path, `HTTP_ERROR`, `INVALID_RESPONSE`, `CITY_NOT_FOUND`); step 2: `App` wiring, Add button, duplicate feedback.

## 2026-12-12 — `weatherApi.ts` tests

- **Did:** Student extended `src/test/services/weatherApi.test.ts` with a `createJsonResponse` helper and tests for: the `geocodeCity` happy path (asserting the URL and the `signal` passed to `fetch`), `CITY_NOT_FOUND` for both a missing and an empty `results` (`it.each`), `HTTP_ERROR` with status, `INVALID_RESPONSE` for a bad list shape and bad city fields, and `fetchCurrentWeather` metric / imperial (`toBeCloseTo` for the °F→°C conversion, the `temperature_unit` param asserted) plus an invalid forecast shape. Uses `vi.useFakeTimers` + `vi.setSystemTime` for a deterministic `fetchedAt`. 32/32 tests pass; `weatherApi.ts` coverage 97% statements / 97% branches (line 60 uncovered); global statements at 76%. Committed `test(weather-api): cover geocoding and forecast responses` (message by the student, commit run by the assistant at their request).
- **Options considered:** Asserting `fetchedAt` with fake timers vs only checking its type.
- **Decision & justification:** Fake timers with a fixed system time, so `fetchedAt` is asserted exactly.
- **Concepts explained:** `toBeCloseTo` for floating-point results.
- **TODO:** Line 60 of `weatherApi.ts` uncovered; step 2: `App` wiring, Add button, duplicate feedback.

## 2026-12-12 — Step 2: Add-location flow wired

- **Did:** `App` calls `useSavedLocations()` and passes `addLocation` to `WeatherSearch` as `onAddLocation`. `WeatherSearch` wraps it in a local `useAddLocationFeedback` hook (added vs "already in your saved locations" message, cleared on a new submit). `SearchResult` renders an "Add to saved locations" button (`type="button"`) that builds `AddLocationInput` field by field, and shows feedback in an `<output>`. Removed the starter placeholder comment from `App`. Rewrote `App.test.tsx` as integration tests: heading, add → saved to `localStorage` with `id` + `status: 'success'`, duplicate → feedback and no second item, feedback cleared on a new search. These mock `useWeatherSearch` with `vi.mock` and use `fireEvent`. All checks pass; 35/35 tests; **global coverage 90% statements / 87% branches; thresholds now met.** Committed `feat(saved-locations): wire add location flow` (message by the student, commit run by the assistant at their request).
- **Options considered:** —
- **Decision & justification:** — (implements the logged UI wiring design)
- **Concepts explained:** —
- **TODO:** Review questions: `fireEvent` vs the planned `userEvent`; mocking the app's own `useWeatherSearch` module vs mocking `fetch` as in the logged strategy; asserting `localStorage` vs visible UI once the list exists. Step 3: `SavedLocations` + `SavedLocationCard`.

## 2026-12-12 — Step 3: `SavedLocations` + `SavedLocationCard` (review)

- **Did:** Student wrote `SavedLocations` (empty-state message; renders a card per location with `key={location.id}`) and `SavedLocationCard` (formatted temperature or "Weather data is unavailable."; loading `<output>`; error `role="alert"`; Refresh button disabled while loading; Remove button). The refetch effect lives in a local `useSavedLocationRefresh` hook: it runs only when `status === 'loading'`, uses deps `[id, latitude, longitude, units, status, onFetchSuccess, onFetchError]`, aborts in cleanup, and a React-free `refreshLocation` reports through `onFetchSuccess` / `onFetchError` with the shared error mapper. `App` wires all `useSavedLocations` callbacks. Checks: lint ✅, format ✅, build ✅, 35/35 tests; global coverage 85% statements / 80% branches (above thresholds); `SavedLocationCard.tsx` is untested at 38%.
- **Options considered:** —
- **Decision & justification:** — (implements the logged design)
- **Concepts explained:** —
- **TODO:** List semantics (Feature 4 says "displayed as a list": the cards sit in a `<div>`, not `<ul>`/`<li>`); the button's accessible name changes to "Refreshing..." while loading; tests for the card (refetch success / error / remove / abort on unmount); the open test-style questions (`fireEvent` vs `userEvent`, mocking the hook vs `fetch`); commit message from the student.

## 2026-12-12 — Step 3 committed (saved-locations list + tests)

- **Did:** The first commit attempt was blocked by the pre-commit hook: `oxfmt --check .` failed on the _unstaged_ `src/test/app/App.test.tsx`. This answered the earlier open question: the hook checks the working tree on disk, not only staged content. The student then fixed formatting, switched the list to `<ul>`/`<li>` (Feature 4 "displayed as a list"), and kept the city name in the loading text. They added `SavedLocationCard.test.tsx` (semantic list, refresh success, refresh failure keeps the previous temperature and shows an error, remove, abort of an in-flight request on remove; network mocked with `vi.spyOn(globalThis, 'fetch')`) and updated `App.test.tsx` (an added location is asserted in the visible list; the location is restored after remount). An untracked `src.zip` seen during the first attempt is gone. All checks pass; 41/41 tests; global coverage 91% statements / 87% branches; `SavedLocationCard.tsx` 100% statements. Committed `9e85046 feat(saved-locations): add saved locations list` (5 files, components and tests together; message by the student, commit run by the assistant at their request).
- **Options considered:** Components and tests in one commit vs a separate `test:` commit.
- **Decision & justification:** One commit; the student asked to "commit our changes" together. No separate reason given.
- **Concepts explained:** The pre-commit format check reads files on disk, so unstaged changes can block a commit.
- **TODO:** `fireEvent` vs `userEvent` still open (the new tests use `fireEvent`); Feature 7 (Error Boundary + test button); deploy; README / PR.

## 2026-12-13 — Feature 7: Error Boundary design

- **Did:** Design only, no code yet. Placement was decided earlier (the boundary wraps the dashboard, the trigger button sits outside it).
- **Options considered:** (1) Trigger: a dedicated test component vs reusing an existing component to throw (criteria: mixing test code into real components, how easy it is to find and remove). (2) Recovery: reset only the boundary vs also clearing the trigger flag (callback vs `key` remount). (3) Logging: `static getDerivedStateFromError` vs `componentDidCatch`. Reading: `docs/README.md` → Error Boundary link.
- **Decision & justification:** (1) `shouldThrowError` state lives in `App`, "because `App` holds both the button and the Error Boundary"; a dedicated `ErrorBoundaryTest` inside the boundary gets it via props and throws during render. (2) The fallback shows "Something went wrong" + a "Try again" button; recovery goes through an `onReset` callback that clears `shouldThrowError` in `App` and `hasError` in the boundary: "if we reset only `hasError`, the flag is still `true` and the error happens again". (3) `getDerivedStateFromError` switches to the fallback; `componentDidCatch(error, info)` logs `error` and `info.componentStack` with `console.error` (a monitoring service like Sentry in a real app).
- **Concepts explained:** Boundaries catch only errors thrown during render/lifecycle, not in event handlers; this is why the throw must happen in render.
- **TODO:** Implement `ErrorBoundary` (the one class component), `ErrorBoundaryTest`, and the trigger button; tests for the fallback and recovery (silence the expected `console.error` in tests).

## 2026-12-13 — Feature 7: own class vs `react-error-boundary`

- **Did:** Decision only, no code.
- **Options considered:** Writing the class component by hand vs using the `react-error-boundary` package (mentioned in the React docs). Criteria: `docs/TASK.md` Feature 7 requires a class component; what the reviewer checks; whether an extra dependency is justified. Note: the task's library ban covers UI component libraries only.
- **Decision & justification:** Own class component: "the review wants to see that I really understand the core React mechanisms `getDerivedStateFromError` and `componentDidCatch`; I'll use ready-made libraries in real projects, but understanding how it works inside instead of a black box".
- **Concepts explained:** —
- **TODO:** Implement `ErrorBoundary`, `ErrorBoundaryTest`, and the trigger button.

## 2026-12-13 — Feature 7: Error Boundary implemented (review)

- **Did:** Student wrote `src/components/ErrorBoundary.tsx`, the only class component: typed props (`children`, `onReset`) and state (`hasError`); `getDerivedStateFromError` switches to the fallback; `componentDidCatch` logs the error and `componentStack`; the fallback (`role="alert"`) has "Something went wrong" and a "Try again" button that resets `hasError` and calls `onReset`. Also `src/features/error-boundary/ErrorBoundaryTest.tsx`, which throws during render when `shouldThrowError` is true. `App` holds `shouldThrowError`; the "Trigger test error" button sits outside the boundary; the boundary wraps the dashboard. Tests: `ErrorBoundary.test.tsx` (fallback shown, error logged, recovery through a small harness) and an `App` integration test (saved locations survive recovery, the search input is reset). Expected `console.error` is silenced with `vi.spyOn(...).mockImplementation` inside `try/finally`. All checks pass; 43/43 tests; coverage 92% statements / 87% branches.
- **Options considered:** —
- **Decision & justification:** — (implements the logged design). Review answers in the student's words: saved locations survive because `useSavedLocations` lives in `App` outside the boundary, while search state inside the unmounted `WeatherSearch` resets, "which is fine for a demo scenario"; both reset updates run in one click handler and are batched, so there is no intermediate render with `shouldThrowError === true`.
- **Concepts explained:** Automatic batching exists since React 18 and also applies in React 19, which the project uses.
- **TODO:** Commit message from the student; deploy + live link; README / PR; `fireEvent` vs `userEvent` still open.

## 2026-12-13 — Feature 7 committed

- **Did:** Committed `ae46f57 feat(error-boundary): add dashboard error recovery` (5 files; message by the student, commit run by the assistant at their request). The pre-commit hook passed.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Open review questions: why `ErrorBoundary` sits in `components/` and `ErrorBoundaryTest` in `features/`; whether `role="alert"` on the fallback was deliberate. Remaining work: deploy + live link, README / PR, `fireEvent` vs `userEvent`.

## 2026-12-13 — Review questions closed (folders, `role="alert"`, `fireEvent`)

- **Did:** No code changes. The student answered the open review questions.
- **Options considered:** (1) Where `ErrorBoundary` and `ErrorBoundaryTest` live. (2) `role="alert"` on the fallback. (3) `fireEvent` vs `userEvent` (the earlier plan mentioned `userEvent`; the tests use `fireEvent`). Criteria: realism of the simulated interaction vs consistency and simplicity of the existing tests.
- **Decision & justification:** (1) `ErrorBoundary` is in `components/` as "a generic infrastructure component, not tied to a business feature, that can wrap different parts of the app"; `ErrorBoundaryTest` is in `features/error-boundary/` as "a demo component for checking the boundary, belonging to that feature". (2) `role="alert"` is deliberate: "the fallback appears after a serious render error, so screen readers announce it immediately". (3) Keep `fireEvent`: "we already have a consistent approach, no point switching libraries just for that; a plain click is enough here; `userEvent` would be more useful for text input, keyboard navigation and interaction sequences". This changes the earlier `userEvent` intent.
- **Concepts explained:** `fireEvent` dispatches a single DOM event; `userEvent` simulates the full interaction sequence and checks that the element can be interacted with.
- **Follow-up:** Asked why `App` tests still use `fireEvent.change` for the city input, the student answered: "their purpose is to verify the application flow after a controlled input receives a value, not to simulate realistic character-by-character typing; `fireEvent.change` is sufficient for this and keeps the test style consistent".
- **TODO:** Deploy + live link, README / PR.

## 2026-12-13 — Deployment: hosting choice

- **Did:** Decision only. `docs/TASK.md` requires deploying the app (e.g. GitHub Pages, Netlify, Vercel) and adding the live link to the PR description.
- **Options considered:** GitHub Pages, Netlify, Vercel (as listed in the task).
- **Decision & justification:** GitHub Pages: "for a project like this it's an easy fit".
- **Concepts explained:** —
- **TODO:** Sub-decisions before deploying: how to publish (a GitHub Actions workflow vs a `gh-pages` branch / package), and Vite `base` for a project page served under `/rs-react-setup/`; then add the live link to the PR description.

## 2026-12-13 — Deployment: publish method and Vite `base`

- **Did:** Decision only.
- **Options considered:** (A) a GitHub Actions workflow vs (B) a `gh-pages` branch / package. Criteria: automatic vs manual deploys, where the build runs and whether checks gate it, extra dependencies, the existing `.github/workflows/ci.yml`. Reading: Vite docs "Deploying a Static Site → GitHub Pages", GitHub docs on custom Pages workflows.
- **Decision & justification:** (A) GitHub Actions: "we already have CI with checks and a build, so the app can be published automatically after all checks pass, without adding `gh-pages` or deploying manually". `base` will be set to `'/rs-react-setup/'`, because with the default `'/'` the built asset links point to the domain root instead of the project page path.
- **Concepts explained:** A GitHub project page is served under `/<repo-name>/`, so asset URLs must include that prefix.
- **TODO:** Add `base` without touching the existing `test` config or the `AI-COACH-RULES` block in `vite.config.ts`; design the deploy job (trigger, dependency on checks, Pages permissions); enable Pages with "GitHub Actions" as the source; add the live link to the PR description.

## 2026-12-13 — Deployment: deploy job design

- **Did:** Design only. `base: '/rs-react-setup/'` added to `vite.config.ts` (one line; the `test` config and the protected block are untouched; the built `index.html` now loads `/rs-react-setup/assets/...`).
- **Options considered:** Trigger branches; a separate job with `needs` vs extra steps in `check`; required permissions. Reading: GitHub Docs on custom Pages workflows.
- **Decision & justification:** (1) Deploy on push to `functional-components_lismaxserg-creator` "to get the link before the PR is merged", and on push to `functional-components` after the merge "to update the main version". (2) A separate `deploy` job with `needs: check`, "so the deploy doesn't start if the checks fail". (3) Add `pages: write` and `id-token: write`; keep `contents: read`.
- **Concepts explained:** —
- **TODO:** How the built `dist/` reaches the `deploy` job (each job runs on a fresh runner); `github-pages` environment branch rules (by default only the default branch `main` may deploy); enable Pages with "GitHub Actions" as the source; add the live link to the PR description.

## 2026-12-13 — Deployment: build artifact and environment rules

- **Did:** Design only.
- **Options considered:** (1) Pass `dist/` from `check` as a Pages artifact vs rebuild inside `deploy`. Criteria: whether exactly the checked build is published; duplicated time and steps. (2) The `github-pages` environment branch rules (by default only the default branch may deploy).
- **Decision & justification:** (1) Artifact: `check` runs `pnpm build` once after the checks, `actions/upload-pages-artifact` packs `dist/`, and `deploy` publishes it with `actions/deploy-pages`, "so we publish exactly the build that passed CI, not the result of a second independent build". (2) Without a rule change, `check` passes and the artifact uploads, but `deploy` fails on the environment protection rule; fix in Settings → Environments → `github-pages` → Deployment branches and tags by adding `functional-components_lismaxserg-creator`.
- **Concepts explained:** Each job runs on a fresh runner, so files must be passed between jobs as artifacts.
- **TODO:** Write the `deploy` job; decide where the Pages permissions live (workflow vs job level) and whether the artifact upload should run on every branch; enable Pages ("GitHub Actions" source) and the environment rule on GitHub; add the live link to the PR description.

## 2026-12-13 — Deployment: deploy job written (review)

- **Did:** Student extended `.github/workflows/ci.yml`. `check` now uploads `./dist` with `actions/upload-pages-artifact@v4`, only on `functional-components_lismaxserg-creator` or `functional-components` (`if:` on `github.ref`). A new `deploy` job has `needs: check`, the same branch `if:`, job-level `permissions` (`pages: write`, `id-token: write`), and `environment: github-pages` with `url` from the `deploy-pages` step output; it runs `actions/deploy-pages@v4`. The workflow-level `contents: read` is unchanged, and the push trigger stays on all branches, so checks still run everywhere. Local checks pass (harness, lint, format, build, 43/43 tests, coverage 92%). The workflow itself is only verified by a real run on GitHub.
- **Options considered:** Permissions at workflow vs job level; limiting by `if:` vs by `branches:` in the trigger.
- **Decision & justification:** Permissions at job level "so `pages: write` and `id-token: write` belong only to `deploy`; `check` doesn't need them, `contents: read` is enough for it; principle of least privilege". `if:` instead of `branches:` "so CI keeps running on all branches and the deploy runs only on the two selected ones; with `branches:` in the trigger the checks on other branches wouldn't run at all".
- **Concepts explained:** —
- **TODO:** Optional `concurrency` group for overlapping deploys; enable Pages ("GitHub Actions" source) and the `github-pages` environment branch rule; commit + push, check the Actions run, open the live URL; add the live link to the PR description.

## 2026-12-13 — Deployment committed and pushed

- **Did:** Committed `5e3d9eb ci(deploy): add GitHub Pages deployment` (`ci.yml` + `vite.config.ts`; message by the student, commit and push run by the assistant at their request). Pushed the branch to `origin`.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** A job-level `permissions` block replaces the workflow-level one, so `deploy` has only `pages` and `id-token`.
- **TODO:** Check the Actions run; enable Pages ("GitHub Actions" source) and the `github-pages` environment branch rule if the deploy fails; open the live URL; add the live link to the PR description; `concurrency` still open.

## 2026-12-13 — Deployment: live check found a second Pages workflow

- **Did:** CI run #10 on `e8f199a` succeeded. The assistant opened `https://lismaxserg-creator.github.io/rs-react-setup/`, which returns 404. The repository's default branch (`origin/main`) already has `.github/workflows/pages.yml` ("Deploy course modules to Pages"). It runs via `workflow_run` after a successful CI on `functional-components_*` branches, builds with `--base=/rs-react-setup/functional-components/`, and publishes the whole site with each module in a subfolder. It ran after our CI and replaced our deployment. The app is live and working at `https://lismaxserg-creator.github.io/rs-react-setup/functional-components/` (heading, search form, units, saved-locations empty state, test-error button all render).
- **Options considered:** (A) keep our own `deploy` job + `base`; (B) remove them and rely on the course workflow; (C) change our job so it doesn't conflict. Criteria: two workflows deploying the same Pages site overwrite each other, so the result depends on which runs last; which URL stays stable for the PR; duplicated configuration; the CLI `--base` in the course workflow overrides the `base` in `vite.config.ts`.
- **Decision & justification:** (B): "the course workflow already builds and publishes all modules, keeps them in separate subfolders and uses the correct `base` via the CLI; our own deploy creates a conflict, and a fixed `base` in the config duplicates the setting".
- **Concepts explained:** `workflow_run` triggers run from the default branch's workflow file, so `pages.yml` applies even though it isn't on the working branch.
- **TODO:** Remove the `deploy` job, the Pages upload step and `base` (student); push; confirm the course workflow redeploys; put `https://lismaxserg-creator.github.io/rs-react-setup/functional-components/` in the PR description.

## 2026-12-13 — Deployment: own deploy job reverted

- **Did:** Following decision (B), `git revert` of `5e3d9eb` created `b15f9fe Revert "ci(deploy): add GitHub Pages deployment"` (default revert message; run by the assistant at the student's request). This removes the Pages upload step, the `deploy` job and `base` from `vite.config.ts`. A local build uses `/assets/...` again; the course workflow sets the module path with `--base` at build time.
- **Options considered:** `git revert` vs a manual edit (criterion: what the history shows a reviewer).
- **Decision & justification:** Declined by student — chose `git revert` but gave no reason. Justification still owed.
- **Concepts explained:** `git revert` creates a new commit that undoes an earlier one without rewriting history.
- **TODO:** Push; confirm the course workflow redeploys and `https://lismaxserg-creator.github.io/rs-react-setup/functional-components/` works; add that link to the PR description.

## 2026-12-13 — Deployment verified live

- **Did:** After pushing `92c41da`, CI and the course workflow "Deploy course modules to Pages" succeeded (student checked Actions). The assistant opened `https://lismaxserg-creator.github.io/rs-react-setup/functional-components/` in the browser: the page loads, and a real search for "Warsaw" returned the current temperature, weather code and an "Add to saved locations" button from the live Open-Meteo API, with no console errors.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** PR description from the course template, with the live link;

## 2026-12-13 — PR opened and decision-log reconciliation

- **Did:** The student opened PR #1 `functional-components_lismaxserg-creator` → `functional-components` (28 commits). The description follows the course template: task link, screenshot, live link, date, self-assessment per Feature 1–8 and penalties. The assistant reshaped the student's own text into the template's checkbox format without changing their marks, and pointed out two invisible links (link text was only an HTML comment) and a date typo, which the student fixed. Reconciled the task's decision points: `useState` vs `useReducer` decided; Error Boundary design decided (placement, fallback, recovery, logging, own class vs library); testing strategy decided (behavior-focused, `fetch` mocked, `fireEvent` kept with a justification); custom-hook boundaries decided (`useWeatherSearch`, `useSavedLocations`, `useLocalStorage`); `useEffect` correctness decided (`AbortController` cleanup in the search hook and the per-card refetch). Deployment decided (course `pages.yml`, own job reverted).
- **Options considered:** For the Feature 8 item "tests for … the custom hook": no dedicated hook test exists; `useLocalStorage` is covered only through an `App` integration test, and `useWeatherSearch` is fully mocked in `App.test.tsx`. Options: mark `[x]` and explain the integration coverage, mark `[±]`, or add a `renderHook` test before the 2026-12-15 deadline.
- **Decision & justification:** Declined by student — marked the custom-hook test item `[x]` and Feature 8 as 20 / 20, without giving a reason. Justification still owed. The `git revert` justification is also still owed.
- **Concepts explained:** HTML comments are not rendered on GitHub, so a link whose text is only a comment is invisible.
- **TODO:** Before review: be ready to explain how the hooks are tested (`useWeatherSearch` is mocked in `App.test.tsx`), or add a `renderHook` test before the 2026-12-15 deadline; `git revert` justification.
