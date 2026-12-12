import { useState, useSyncExternalStore } from 'react'
import Autocomplete from './Autocomplete'
import {
  searchCountries,
  getApiCallCount,
  resetApiCallCount,
  subscribeApiCallCount,
} from '../../api/mockSearch'
import type { Country } from '../../types/search'

export default function AutocompleteDemo() {
  const [selected, setSelected] = useState<Country | null>(null)
  const apiCalls = useSyncExternalStore(subscribeApiCallCount, getApiCallCount)

  return (
    <div className="demo">
      <h2>Autocomplete</h2>
      <p>Spec: <code>src/components/Autocomplete/PROBLEM.md</code>. Open the console to see API logs.</p>

      <Autocomplete<Country>
        fetchSuggestions={searchCountries}
        onSelect={setSelected}
        getOptionLabel={(c) => c.name}
        debounceMs={300}
        minChars={1}
        placeholder="Search countries…"
      />

      <div className="demo-panel">
        <div>
          API calls: <strong>{apiCalls}</strong>{' '}
          <button type="button" onClick={resetApiCallCount}>reset</button>
        </div>
        <div>
          Selected: <strong>{selected ? `${selected.name} (${selected.region})` : '—'}</strong>
        </div>
      </div>

      <p>
        <button type="button">A focusable element after the input (to test Tab)</button>
      </p>
    </div>
  )
}
