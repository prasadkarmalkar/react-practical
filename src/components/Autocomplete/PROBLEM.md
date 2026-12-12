# #1 — Autocomplete (debounce + cache + keyboard navigation)

Build a reusable `<Autocomplete />` search box. As the user types, it fetches
suggestions from a slow, unreliable API and shows them in a dropdown the user
can drive entirely from the keyboard.

**Timebox:** 90 minutes for core requirements, then try the stretch goals.
**Rules:** no libraries (no lodash, react-query, downshift). React hooks only.

---

## The API (already written for you)

`src/api/mockSearch.ts` exports:

```js
searchCountries(query, { signal }) // => Promise<Array<{ id, name, region }>>
getApiCallCount()                  // how many times the API was really hit
resetApiCallCount()
```

What it does, on purpose:
- Each call takes a **random 150–1200 ms**, so responses can come back **out of order**.
- About **10% of calls fail** with an error.
- It supports `AbortSignal`. If you abort, it rejects with `DOMException('AbortError')`.
- An empty query returns `[]`.

Do **not** edit this file. Handle its behaviour in your component.

---

## Component API

```jsx
<Autocomplete
  fetchSuggestions={searchCountries}   // (query, { signal }) => Promise<Item[]>
  onSelect={(item) => {}}              // called when the user picks an item
  getOptionLabel={(item) => item.name} // turns an item into display text
  debounceMs={300}
  minChars={1}
  placeholder="Search countries…"
/>
```

---

## Core requirements

### 1. Debounce
- [ ] Wait until the user stops typing for `debounceMs` before fetching.
- [ ] Write your own `useDebounce` hook in `src/hooks/useDebounce.ts`.
- [ ] Typing "india" quickly should make **1** API call, not 5.

### 2. Cache
- [ ] Cache results by query, so a query already searched is shown instantly with no API call.
- [ ] Normalise the key: `"India "` and `"india"` share one entry.
- [ ] Typing `ind` → `india` → backspace to `ind` must **not** call the API for `ind` again.
      (Watch the "API calls" counter in the demo.)
- [ ] Decide where the cache lives: per component instance, or shared at module level? Be ready to explain your choice.

### 3. Race conditions
- [ ] A slow response for an old query must **never** replace the results for the current query.
- [ ] Cancel requests that are no longer needed (`AbortController`).
- [ ] An aborted request is **not** an error and must not show an error message.

### 4. UI states
- [ ] **Loading:** show an indicator while a request is in flight.
- [ ] **Empty:** show "No results for "xyz"".
- [ ] **Error:** show an error message and a **Retry** button.
- [ ] Highlight the part of each suggestion that matches the query (`<mark>` is fine).
- [ ] Below `minChars`, show no dropdown and make no call.

### 5. Keyboard navigation
| Key        | Behaviour |
|------------|-----------|
| `↓` / `↑`  | Move the active option. Wrap around at the ends. |
| `Enter`    | Select the active option. |
| `Escape`   | Close the dropdown. Press again to clear the input. |
| `Tab`      | Close the dropdown and let focus move on normally. |

- [ ] The active option scrolls into view if the list overflows.
- [ ] Hovering with the mouse updates the active option too.
- [ ] Clicking an option selects it. Careful: `blur` fires before `click`.
- [ ] Clicking outside the component closes the dropdown.

### 6. Accessibility (ARIA combobox pattern)
- [ ] Input: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-autocomplete="list"`.
- [ ] List: `role="listbox"`. Items: `role="option"`, `aria-selected`, unique `id`s (use `useId`).
- [ ] **Focus stays in the input** the whole time. Arrow keys move the *active descendant*, not real focus.

---

### 7. TypeScript
- [ ] No `any`. The component stays generic (`Autocomplete<T>`) and the demo uses it with `Country`.
- [ ] Model request state as a type, ideally a discriminated union
      (e.g. `{ status: 'error'; error: string } | { status: 'success'; data: T[] } | …`).
- [ ] Narrow the `unknown` from `catch (err)` properly before reading `.name` or `.message`.
- [ ] Type the refs: `useRef<HTMLDivElement>(null)`, `useRef<Map<string, T[]>>(new Map())`.
- [ ] Remove the temporary `void ...` lines in the stubs once each value is used.

---

## Acceptance checklist (test these manually)

1. Type `united` fast: the API counter goes up by 1.
2. Type `a`, wait, type `al`, wait, delete back to `a`: no new call for `a`.
3. Type `in`, then quickly `ind`: only `ind`'s results show, never `in`'s arriving late.
4. Keep searching until an error happens. Retry works and no stale data shows.
5. Use the whole thing with the mouse unplugged.
6. Select an item: the input shows its label, the dropdown closes, and `onSelect` fires once.
7. With React StrictMode on (it already is), nothing fires twice in a way the user can see.

---

## Stretch goals
- [ ] Cache with a **TTL** (e.g. 60s) and an **LRU** limit (e.g. 50 entries).
- [ ] Extract the logic into a `useAutocomplete()` hook so the UI is just markup.
- [ ] `Home` / `End` / `PageUp` / `PageDown` support.
- [ ] Group results by `region` with section headers (keyboard nav skips the headers).
- [ ] `aria-live` region announcing "5 results available".
- [ ] Write tests with Vitest + Testing Library using fake timers.

---

## Interview questions to be ready for
- Why debounce and not throttle here? When would throttle be better?
- `useRef` vs `useState` for the cache: what changes?
- What happens if `fetchSuggestions` is an inline arrow function passed by the parent?
- An `ignore` flag in the effect, or `AbortController`? What does each actually prevent?
- Why `onMouseDown` + `preventDefault` instead of `onClick` on options?
