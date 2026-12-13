export interface FeedItem {
  id: number
  title: string
  author: string
  body: string
}

/** One page of results. `nextCursor` is null when there are no more pages. */
export interface Page<T> {
  items: T[]
  nextCursor: number | null
}

/** Any async page loader the InfiniteList can call. Pass `null` cursor for the first page. */
export type FetchPage<T> = (
  cursor: number | null,
  options: { signal?: AbortSignal },
) => Promise<Page<T>>
