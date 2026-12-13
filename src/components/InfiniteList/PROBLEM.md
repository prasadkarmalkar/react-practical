# #2 — Infinite scroll (IntersectionObserver) + virtualization

Build a reusable `<InfiniteList />` that loads a long feed page by page as the
user scrolls, and only keeps the visible rows in the DOM, however many are loaded.

Do it in two parts:
- **Part 1: infinite scroll.** Load more pages when the user nears the bottom, using `IntersectionObserver`. Render every loaded row.
- **Part 2: virtualization.** Keep loading the same way, but render only the rows in view (plus a few extra).

The demo has a **Virtualized** checkbox that switches between the two, and counters for **API calls** and **Rows in the DOM**.

**Timebox:** 60 minutes for Part 1, 60 minutes for Part 2, then stretch goals.
**Rules:** no libraries (no react-window, react-virtual, react-query, react-intersection-observer). React hooks and browser APIs only.

---

## The API (already written for you)

`src/api/mockFeed.ts` exports:

```ts
fetchFeedPage(cursor, { signal }) // => Promise<{ items: FeedItem[], nextCursor: number | null }>
getFeedCallCount()                // how many times the API was really hit
resetFeedCallCount()
TOTAL_ITEMS                       // 1000
PAGE_SIZE                         // 20
```

What it does, on purpose:
- Pass `null` for the first page. Each response gives you the `nextCursor` for the next one.
- On the last page, `nextCursor` is `null`. There are 50 pages in total.
- Each call takes a **random 300–1200 ms**.
- About **10% of calls fail** with an error.
- It supports `AbortSignal`. If you abort, it rejects with `DOMException('AbortError')`.

Do **not** edit this file. Handle its behaviour in your component.

---

## Component API

```tsx
<InfiniteList<FeedItem>
  fetchPage={fetchFeedPage}          // (cursor, { signal }) => Promise<Page<T>>
  renderItem={(item, index) => <Card item={item} />}
  getKey={(item) => item.id}
  itemHeight={80}                    // every row is exactly this tall (px)
  height={480}                       // height of the scroll container (px)
  overscan={5}                       // extra rows above and below the visible ones
  virtualized                        // Part 2
/>
```

## Files

| File | What you write |
|---|---|
| `src/hooks/useIntersectionObserver.ts` | The observer hook |
| `src/components/InfiniteList/InfiniteList.tsx` | The component |
| `src/components/InfiniteList/virtualRange.ts` | A pure function: which rows to render for a scroll position |
| `InfiniteList.css` | Starter styles; change them as you like |

---

## Part 1: Infinite scroll

### 1. `useIntersectionObserver` hook
- [ ] Observe `targetRef` inside `rootRef`, and call `onIntersect` only when the target **is intersecting**.
- [ ] Support `rootMargin` and `enabled`.
- [ ] Disconnect the observer in the effect cleanup.
- [ ] Do **not** recreate the observer every render just because the parent passed a new inline `onIntersect`. Keep the latest callback in a ref.

### 2. Loading pages
- [ ] Load the first page on mount.
- [ ] Put a sentinel (an empty 1px `div`) after the last row. When it comes within `200px` of view, load the next page.
- [ ] **Never** start a second request while one is in flight. Scrolling fast must not load the same page twice.
- [ ] Stop when `nextCursor` is `null`: no more observing and no more calls.
- [ ] Abort the in-flight request when the component unmounts. An aborted request is **not** an error.
- [ ] Works under React StrictMode (it's on), which mounts, unmounts and mounts again in dev. The first page must not appear twice.
- [ ] If the first page doesn't fill the container, keep loading until it does or there are no more pages. Think about why the sentinel might not "re-intersect".

### 3. UI states
- [ ] **Initial loading:** shown while the first page loads, with no rows yet.
- [ ] **Loading more:** a row at the bottom while the next page loads.
- [ ] **Error on the first page:** message + **Retry**.
- [ ] **Error on a later page:** keep the rows already loaded, show the message + **Retry** at the bottom.
- [ ] **Empty:** "Nothing here yet" if the first page has no items.
- [ ] **End:** "You've reached the end" after the last page.

---

## Part 2: Virtualization

### 4. `getVirtualRange` (pure function)
- [ ] Given `count`, `itemHeight`, `viewportHeight`, `scrollTop` and `overscan`, return `startIndex`, `endIndex` and `totalHeight`.
- [ ] Clamp to `[0, count - 1]`. Handle `count === 0`.
- [ ] No React in this file, so it's easy to unit test.

### 5. Rendering
- [ ] Track `scrollTop` from the container's `onScroll`.
- [ ] Render a full-height spacer (`totalHeight`) so the scrollbar has its real size.
- [ ] Render only rows `startIndex..endIndex`, positioned absolutely with `transform: translateY(index * itemHeight px)`.
- [ ] Keys are `getKey(item)`, **not** the position in the rendered slice.
- [ ] The sentinel still works: place it at `top: totalHeight` inside the spacer.
- [ ] When `virtualized` is false, Part 1 behaviour is unchanged.

### 6. Performance
- [ ] After scrolling through all 1000 items, **Rows in the DOM** stays around `ceil(height / itemHeight) + 2 × overscan`. That's roughly 17–18 with the demo's numbers.
- [ ] Scrolling stays smooth. Don't re-render more than once per frame; `requestAnimationFrame` is one way.
- [ ] `renderItem` is only called for rendered rows.

---

### 7. Accessibility
- [ ] The container has `role="feed"`, an `aria-label`, `aria-busy` while loading, and `tabIndex={0}`, so it can be scrolled with the keyboard.
- [ ] Each row is an `article` with `aria-posinset` (1-based) and `aria-setsize` (`-1` while the total is unknown).

### 8. TypeScript
- [ ] No `any`. The component stays generic (`InfiniteList<T>`), and the demo uses it with `FeedItem`.
- [ ] Model the request state as a type, ideally a discriminated union.
- [ ] Narrow the `unknown` from `catch` before reading `.name` or `.message`.
- [ ] Type the refs: `useRef<HTMLDivElement>(null)`, `useRef<AbortController | null>(null)`.
- [ ] Remove the temporary `void ...` lines once each value is used.

---

## Acceptance checklist (test these manually)

1. Open the page: exactly **1** API call, and 20 rows appear.
2. Scroll slowly to the bottom: one new call per page, and the next page arrives before you hit the end.
3. Fling the scrollbar to the bottom repeatedly: the counter never goes up by 2 for one page.
4. Keep scrolling until an error happens. The loaded rows stay, Retry loads that page, and no page is skipped or duplicated.
5. Scroll all the way: "You've reached the end" shows after item #1000, and no more calls happen.
6. Turn on **Virtualized** and scroll to the end: **Rows in the DOM** stays below ~20, and the scrollbar size looks right.
7. Switch tabs in the nav while a page is loading: the console shows `aborted`, and there are no errors or warnings.
8. With StrictMode on (it already is), the first page never appears twice.

---

## Stretch goals
- [ ] **Variable row heights:** measure each row with `ResizeObserver`, cache the heights, and look up offsets with binary search. Use the item's `body` without the one-line clamp.
- [ ] Extract `useVirtualizer()` and `useInfiniteLoader()` hooks so the component is just markup.
- [ ] A "Jump to item #N" input that scrolls there, loading pages first if needed.
- [ ] Keyboard: ↓/↑ move a focused row; Home and End jump to the start and end.
- [ ] Restore the scroll position when you come back to the tab.
- [ ] Write unit tests for `getVirtualRange` with Vitest.

---

## Interview questions to be ready for
- Why `IntersectionObserver` instead of a `scroll` listener that checks `scrollTop + clientHeight >= scrollHeight`?
- Why must `root` be the scroll container here, not the default viewport?
- Your observer callback reads `isLoading` from state and gets an old value. Why? Why does a ref fix it?
- What does `rootMargin` buy you, and what happens if it's too large?
- What does overscan trade off? What happens with `overscan = 0` when scrolling fast?
- Why `transform: translateY` rather than `top`, or a spacer row above the visible ones?
- What breaks with virtualization: browser find (Ctrl+F), screen readers, text selection, scroll anchoring?
- Cursor-based or offset-based pagination: which handles items being inserted while you scroll?
