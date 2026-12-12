import { useEffect, useState } from 'react'

/**
 * useDebounce(value, delay)
 *
 * Returns `value`, but only after it has stopped changing for `delay` ms.
 *
 * TODO:
 *  - Keep the debounced value in state
 *  - Start a timer whenever `value` changes
 *  - Clear the old timer when `value` changes again, or on unmount
 *
 * Note: this hook is generic, so it works for any type T, not just strings.
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(()=> {
    const id = setTimeout(() => {
      setDebouncedValue(value);
    }, delay)
    return () => {
      clearTimeout(id);
    }
  }, [value, delay])
  return debouncedValue;
}
