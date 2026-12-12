export interface Country {
  id: number
  name: string
  region: string
}

/** Any async search function the Autocomplete can call. */
export type FetchSuggestions<T> = (
  query: string,
  options: { signal?: AbortSignal },
) => Promise<T[]>
