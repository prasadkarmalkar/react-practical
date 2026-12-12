import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useDebounce } from '../../hooks/useDebounce'
import type { FetchSuggestions } from '../../types/search'
import './Autocomplete.css'

/**
 * See PROBLEM.md in this folder for the full spec.
 *
 * Generic over T, the type of one suggestion item (e.g. Country).
 */
export interface AutocompleteProps<T> {
  fetchSuggestions: FetchSuggestions<T>
  onSelect: (item: T) => void
  getOptionLabel?: (item: T) => string
  debounceMs?: number
  minChars?: number
  placeholder?: string
}

/**
 * Request state as a discriminated union: `data` only exists on success and
 * `error` only exists on error, so TypeScript stops us reading the wrong one.
 */
type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T[] }
  | { status: 'error'; error: string }

/** Cache key: "India " and "india" share one entry. */
const normalise = (q: string) => q.trim().toLowerCase()

export default function Autocomplete<T>({
  fetchSuggestions,
  onSelect,
  getOptionLabel = (item: T) => String(item),
  debounceMs = 300,
  minChars = 1,
  placeholder = 'Search…',
}: AutocompleteProps<T>) {
  const id = useId()
  const listboxId = `${id}-listbox`
  const optionId = (i: number) => `${id}-opt-${i}`

  const [query, setQuery] = useState('')
  const [request, setRequest] = useState<RequestState<T>>({ status: 'idle' })
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [retry, setRetry] = useState(0)

  const debouncedValue = useDebounce(query, debounceMs)

  // Cache lives in a ref, per component instance:
  //  - useRef, not useState: writing to the cache should not re-render.
  //  - per instance, not module scope: two Autocompletes can use different
  //    fetchSuggestions functions, and a shared cache would mix their results.
  const cacheRef = useRef<Map<string, T[]>>(new Map())

  // Set when the user picks an item, so the label we write into the input
  // does not trigger a pointless search for it.
  const skipFetchForRef = useRef<string | null>(null)

  const wrapperRef = useRef<HTMLDivElement>(null)

  // Fetch effect
  useEffect(() => {
    const q = debouncedValue.trim()
    if (q.length < minChars) return
    if (skipFetchForRef.current === debouncedValue) return

    const key = normalise(q)
    const cached = cacheRef.current.get(key)
    if (cached) {
      setRequest({ status: 'success', data: cached })
      setActiveIndex(-1)
      return
    }

    setRequest({ status: 'loading' })
    const abort = new AbortController()

    fetchSuggestions(q, { signal: abort.signal })
      .then((data) => {
        cacheRef.current.set(key, data) // only successes are cached, so Retry still fetches
        setRequest({ status: 'success', data })
        setActiveIndex(-1)
      })
      .catch((err: unknown) => {
        // Aborted because the query changed or we unmounted: not an error.
        if (err instanceof DOMException && err.name === 'AbortError') return
        setRequest({
          status: 'error',
          error: err instanceof Error ? err.message : 'Something went wrong',
        })
      })

    return () => abort.abort()
  }, [debouncedValue, fetchSuggestions, minChars, retry])

  const suggestions = request.status === 'success' ? request.data : []

  // The dropdown is open only if the user hasn't closed it AND the input is long enough.
  // The length check also hides a late response that lands after the input was cleared.
  const showDropdown = isOpen && query.trim().length >= minChars
  const showList = showDropdown && suggestions.length > 0

  function closeDropdown() {
    setIsOpen(false)
    setActiveIndex(-1)
  }

  function resetSearch() {
    setRequest({ status: 'idle' })
    setActiveIndex(-1)
  }

  function selectItem(item: T) {
    const label = getOptionLabel(item)
    skipFetchForRef.current = label
    setQuery(label)
    closeDropdown()
    onSelect(item)
  }

  function handleChange(next: string) {
    skipFetchForRef.current = null // the user is typing again: search normally
    setQuery(next)
    setIsOpen(true)
    setActiveIndex(-1)
    if (next.trim().length < minChars) resetSearch()
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    const count = suggestions.length

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault() // stop the cursor jumping to the end of the input
        if (!isOpen) { setIsOpen(true); return }
        if (!showList) return
        setActiveIndex((i) => (i + 1) % count) // last -> first
        break

      case 'ArrowUp':
        e.preventDefault() // stop the cursor jumping to the start of the input
        if (!showList) return
        setActiveIndex((i) => (i <= 0 ? count - 1 : i - 1)) // first (or none) -> last
        break

      case 'Enter':
        if (showList && activeIndex >= 0 && activeIndex < count) {
          e.preventDefault() // don't submit a surrounding form
          selectItem(suggestions[activeIndex])
        }
        break

      case 'Escape':
        if (showDropdown) {
          closeDropdown() // 1st press: close
        } else {
          skipFetchForRef.current = null // 2nd press: clear
          setQuery('')
          resetSearch()
        }
        break

      case 'Tab':
        closeDropdown() // no preventDefault: focus moves on normally
        break
    }
  }

  // Close on outside click. Only listens while open.
  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false)
        setActiveIndex(-1)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isOpen])

  // Scroll the active option into view when it changes.
  useEffect(() => {
    if (!showList || activeIndex < 0) return
    // getElementById, not querySelector: useId ids contain ':' which would need escaping in a selector.
    document.getElementById(`${id}-opt-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, showList, id])

  return (
    <div className="ac" ref={wrapperRef}>
      <input
        className="ac-input"
        type="text"
        value={query}
        placeholder={placeholder}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={showList && activeIndex >= 0 ? optionId(activeIndex) : undefined}
      />

      {showDropdown && request.status === 'loading' && (
        <p className="ac-status" aria-live="polite">Loading…</p>
      )}

      {showList && (
        <ul id={listboxId} role="listbox" className="ac-list">
          {suggestions.map((suggestion, i) => (
            <li
              key={i}
              id={optionId(i)}
              role="option"
              aria-selected={i === activeIndex}
              className={`ac-option${i === activeIndex ? ' is-active' : ''}`}
              onMouseEnter={() => setActiveIndex(i)}
              // mousedown + preventDefault: the input keeps focus (no blur),
              // so the dropdown is still there when we select.
              onMouseDown={(e) => {
                e.preventDefault()
                selectItem(suggestion)
              }}
            >
              <HighlightMatch text={getOptionLabel(suggestion)} query={debouncedValue} />
            </li>
          ))}
        </ul>
      )}

      {showDropdown && request.status === 'success' && suggestions.length === 0 && (
        <p className="ac-status">No results for "{debouncedValue.trim()}"</p>
      )}

      {showDropdown && request.status === 'error' && (
        <div className="ac-status ac-error" role="alert">
          Error: {request.error}{' '}
          <button type="button" onClick={() => setRetry((prev) => prev + 1)}>Retry</button>
        </div>
      )}
    </div>
  )
}

/**
 * Wraps the first part of `text` that matches `query` (case-insensitive) in <mark>.
 * e.g. <HighlightMatch text="United States" query="sta" /> -> United <mark>Sta</mark>tes
 */
function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim()
  if (!q) return <>{text}</>

  // Search case-insensitively, but slice the original text so its casing is kept.
  const start = text.toLowerCase().indexOf(q.toLowerCase())
  if (start === -1) return <>{text}</>

  const end = start + q.length
  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  )
}
