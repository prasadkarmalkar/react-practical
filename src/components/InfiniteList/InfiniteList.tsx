import { useEffect, useRef, useState, type ReactNode } from "react";
import { useIntersectionObserver } from "../../hooks/useIntersectionObserver";
import type { FetchPage } from "../../types/feed";
import { getVirtualRange } from "./virtualRange";
import "./InfiniteList.css";

/**
 * See PROBLEM.md in this folder for the full spec.
 *
 * Generic over T, the type of one item (e.g. FeedItem).
 */
export interface InfiniteListProps<T> {
  fetchPage: FetchPage<T>;
  renderItem: (item: T, index: number) => ReactNode;
  getKey: (item: T) => string | number;
  /** Fixed height of every row, in px. */
  itemHeight: number;
  /** Height of the scroll container, in px. */
  height: number;
  /** Extra rows rendered above/below the visible ones. */
  overscan?: number;
  /** Part 1: build with this false. Part 2: make true work. */
  virtualized?: boolean;
}

/** Named RequestState, not Request: `Request` is already a built-in Fetch API type. */
type RequestState =
  | { status: "idle" } // ready to load the next page
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "done" }; // no more pages

export default function InfiniteList<T>({
  fetchPage,
  renderItem,
  getKey,
  itemHeight,
  height,
  overscan = 5,
  virtualized = true,
}: InfiniteListProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const [items, setItems] = useState<T[]>([]);
  const [request, setRequest] = useState<RequestState>({ status: "idle" });
  const cursorRef = useRef<number | null>(null); // cursor for the next page
  const inFlightRef = useRef(false); // is a request running right now?
  const abortRef = useRef<AbortController | null>(null); // so we can cancel on unmount

  const [scrollTop, setScrollTop] = useState(0);
  const rafRef = useRef<number | null>(null);

  function loadMore() {
    if (inFlightRef.current || request.status === "done") return;
    inFlightRef.current = true;
    setRequest({ status: "loading" });

    const controller = new AbortController();
    abortRef.current = controller;

    fetchPage(cursorRef.current, { signal: controller.signal })
      .then((value) => {
        setItems((prev) => [...prev, ...value.items]);
        cursorRef.current = value.nextCursor;
        setRequest(
          value.nextCursor === null ? { status: "done" } : { status: "idle" },
        );
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setRequest({
          status: "error",
          error: err instanceof Error ? err.message : "Something went wrong",
        });
      })
      .finally(() => {
        inFlightRef.current = false;
      });
  }

  // Abort the in-flight request on unmount. (The first page is loaded by the
  // observer below: the sentinel is visible while the list is empty.)
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Load the next page when the sentinel is within 200px of view. Only observe
  // while idle: not while loading, after an error, or when there are no more pages.
  useIntersectionObserver({
    targetRef: sentinelRef,
    rootRef: containerRef,
    onIntersect: loadMore,
    rootMargin: "200px",
    enabled: request.status === "idle",
  });

  function handleScroll() {
    if (!virtualized) return;
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      setScrollTop(containerRef.current?.scrollTop ?? 0);
    });
  }

  const range = virtualized
    ? getVirtualRange({
        count: items.length,
        itemHeight,
        viewportHeight: height,
        scrollTop,
        overscan,
      })
    : {
        startIndex: 0,
        endIndex: items.length - 1,
        totalHeight: items.length * itemHeight,
      };

  const rows = items
    .slice(range.startIndex, range.endIndex + 1)
    .map((item, i) => {
      const index = range.startIndex + i;
      return (
        <div
          key={getKey(item)}
          className={virtualized ? "il-row" : "il-row is-static"}
          style={
            virtualized
              ? {
                  height: itemHeight,
                  transform: `translateY(${index * itemHeight}px)`,
                }
              : { height: itemHeight }
          }
          role='article'
          aria-posinset={index + 1}
          aria-setsize={request.status === "done" ? items.length : -1}
        >
          {renderItem(item, index)}
        </div>
      );
    });

  return (
    <div
      ref={containerRef}
      className='il'
      style={{ height }}
      onScroll={handleScroll}
      role='feed'
      aria-label='Posts'
      aria-busy={request.status === "loading"}
      tabIndex={0}
    >
      {virtualized ? (
        <div className='il-inner' style={{ height: range.totalHeight }}>
          {rows}
        </div>
      ) : (
        rows
      )}

      {request.status === "loading" && items.length === 0 && (
        <p className='il-status'>Loading…</p>
      )}
      {request.status === "loading" && items.length > 0 && (
        <p className='il-status'>Loading more…</p>
      )}
      {request.status === "error" && (
        <div className='il-status' role='alert'>
          {request.error}{" "}
          <button type='button' onClick={() => loadMore()}>
            Retry
          </button>
        </div>
      )}
      {request.status === "done" && items.length === 0 && (
        <p className='il-status'>Nothing here yet</p>
      )}
      {request.status === "done" && items.length > 0 && (
        <p className='il-status'>You've reached the end</p>
      )}

      <div ref={sentinelRef} className='il-sentinel' />
    </div>
  );
}
