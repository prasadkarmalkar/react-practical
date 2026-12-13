// Fake, deliberately unreliable paginated feed API. DO NOT EDIT. Handle its quirks in your component.
// - 1000 items in total, 20 per page (50 pages)
// - random latency (300–1200ms)
// - ~10% failure rate
// - supports AbortSignal
import type { FeedItem, Page } from '../types/feed'

export const TOTAL_ITEMS = 1000
export const PAGE_SIZE = 20
const FAILURE_RATE = 0.1

const AUTHORS = ['Asha', 'Ben', 'Chen', 'Dana', 'Elif', 'Femi', 'Gita', 'Hugo']
const WORDS = (
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor ' +
  'incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud'
).split(' ')

/** Deterministic: the same id always gives the same item. Body length varies (for the stretch goal). */
function makeItem(id: number): FeedItem {
  const words = 8 + ((id * 7) % 40)
  const body = Array.from({ length: words }, (_, i) => WORDS[(id + i * 3) % WORDS.length]).join(' ')
  return {
    id,
    title: `Post #${id}`,
    author: AUTHORS[id % AUTHORS.length],
    body: body.charAt(0).toUpperCase() + body.slice(1) + '.',
  }
}

let apiCallCount = 0
const listeners = new Set<() => void>()

export const getFeedCallCount = (): number => apiCallCount
export const resetFeedCallCount = () => {
  apiCallCount = 0
  listeners.forEach((fn) => fn())
}
// Lets the demo panel re-render when the counter changes (useSyncExternalStore).
export const subscribeFeedCallCount = (fn: () => void): (() => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/**
 * Cursor = index of the first item of the page. Pass null for the first page.
 * Resolves with `nextCursor: null` on the last page.
 */
export function fetchFeedPage(
  cursor: number | null,
  { signal }: { signal?: AbortSignal } = {},
): Promise<Page<FeedItem>> {
  apiCallCount++
  listeners.forEach((fn) => fn())

  const start = cursor ?? 0
  const latency = 300 + Math.random() * 900

  console.log(`[feed] → cursor=${start} (${Math.round(latency)}ms)`)

  return new Promise<Page<FeedItem>>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }

    const timer = setTimeout(() => {
      if (Math.random() < FAILURE_RATE) {
        console.log(`[feed] ✗ cursor=${start} failed`)
        reject(new Error('Server error (500). Please try again.'))
        return
      }
      const end = Math.min(start + PAGE_SIZE, TOTAL_ITEMS)
      const items: FeedItem[] = []
      for (let i = start; i < end; i++) items.push(makeItem(i + 1))
      const nextCursor = end < TOTAL_ITEMS ? end : null
      console.log(`[feed] ← cursor=${start} (${items.length} items, next=${nextCursor})`)
      resolve({ items, nextCursor })
    }, latency)

    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      console.log(`[feed] ⊘ cursor=${start} aborted`)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })
}
