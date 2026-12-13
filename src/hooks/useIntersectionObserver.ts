import { useEffect, useRef, type RefObject } from 'react'

export interface UseIntersectionObserverOptions {
  /** The element to watch (e.g. the sentinel at the bottom of the list). */
  targetRef: RefObject<Element | null>
  /** The scroll container. Leave out to use the browser viewport. */
  rootRef?: RefObject<Element | null>
  /** Called when the target enters the root (plus rootMargin). */
  onIntersect: () => void
  /** Grow the root's box, e.g. '200px' to fire before the target is actually visible. */
  rootMargin?: string
  /** When false, don't observe at all (e.g. while loading, or when there are no more pages). */
  enabled?: boolean
}

/**
 * useIntersectionObserver({ targetRef, rootRef, onIntersect, rootMargin, enabled })
 *
 * Calls `onIntersect` when `targetRef` scrolls into view inside `rootRef`.
 */
export function useIntersectionObserver(options: UseIntersectionObserverOptions): void {
  const onIntersectRef = useRef(options.onIntersect)
  useEffect(() => {
    onIntersectRef.current = options.onIntersect
  })
  useEffect(() => {
    if (options.enabled === false) return;
    const target = options.targetRef.current
    if (!target) return;

    const observer = new IntersectionObserver((entries: IntersectionObserverEntry[]) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        onIntersectRef.current()
      }
    }, {
      rootMargin: options.rootMargin ?? '0px',
      root: options.rootRef?.current ?? null,
    });

    observer.observe(target);

    return () => {
      observer.disconnect();
    }
  }, [options.targetRef, options.rootMargin, options.rootRef, options.enabled])
}
