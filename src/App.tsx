import { useState, type ComponentType } from 'react'
import AutocompleteDemo from './components/Autocomplete/AutocompleteDemo'
import InfiniteListDemo from './components/InfiniteList/InfiniteListDemo'
import './App.css'

// Machine-coding pack: add each component here as you build it.
interface ComponentEntry {
  key: string
  label: string
  Demo?: ComponentType
}

const COMPONENTS: ComponentEntry[] = [
  { key: 'autocomplete', label: '1. Autocomplete', Demo: AutocompleteDemo },
  { key: 'infinite-list', label: '2. Infinite list', Demo: InfiniteListDemo },
  { key: 'c3', label: '3. —' },
  { key: 'c4', label: '4. —' },
  { key: 'c5', label: '5. —' },
  { key: 'c6', label: '6. —' },
  { key: 'c7', label: '7. —' },
  { key: 'c8', label: '8. —' },
]

function App() {
  const [active, setActive] = useState(COMPONENTS[0].key)
  const current = COMPONENTS.find((c) => c.key === active)

  return (
    <div className="app">
      <nav className="app-nav">
        {COMPONENTS.map((c) => (
          <button
            key={c.key}
            type="button"
            disabled={!c.Demo}
            className={c.key === active ? 'is-active' : ''}
            onClick={() => setActive(c.key)}
          >
            {c.label}
          </button>
        ))}
      </nav>
      <main className="app-main">{current?.Demo ? <current.Demo /> : <p>Coming soon</p>}</main>
    </div>
  )
}

export default App
