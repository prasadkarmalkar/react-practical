// Fake, deliberately unreliable search API. DO NOT EDIT. Handle its quirks in your component.
// - random latency (150–1200ms), so responses can arrive out of order
// - ~10% failure rate
// - supports AbortSignal
import type { Country } from '../types/search'

const COUNTRIES: Country[] = (
  [
  ['Afghanistan', 'Asia'], ['Albania', 'Europe'], ['Algeria', 'Africa'], ['Andorra', 'Europe'],
  ['Angola', 'Africa'], ['Argentina', 'Americas'], ['Armenia', 'Asia'], ['Australia', 'Oceania'],
  ['Austria', 'Europe'], ['Azerbaijan', 'Asia'], ['Bahamas', 'Americas'], ['Bahrain', 'Asia'],
  ['Bangladesh', 'Asia'], ['Barbados', 'Americas'], ['Belarus', 'Europe'], ['Belgium', 'Europe'],
  ['Belize', 'Americas'], ['Benin', 'Africa'], ['Bhutan', 'Asia'], ['Bolivia', 'Americas'],
  ['Bosnia and Herzegovina', 'Europe'], ['Botswana', 'Africa'], ['Brazil', 'Americas'],
  ['Brunei', 'Asia'], ['Bulgaria', 'Europe'], ['Burkina Faso', 'Africa'], ['Burundi', 'Africa'],
  ['Cambodia', 'Asia'], ['Cameroon', 'Africa'], ['Canada', 'Americas'], ['Chad', 'Africa'],
  ['Chile', 'Americas'], ['China', 'Asia'], ['Colombia', 'Americas'], ['Costa Rica', 'Americas'],
  ['Croatia', 'Europe'], ['Cuba', 'Americas'], ['Cyprus', 'Europe'], ['Czechia', 'Europe'],
  ['Denmark', 'Europe'], ['Djibouti', 'Africa'], ['Dominican Republic', 'Americas'],
  ['Ecuador', 'Americas'], ['Egypt', 'Africa'], ['El Salvador', 'Americas'], ['Estonia', 'Europe'],
  ['Ethiopia', 'Africa'], ['Fiji', 'Oceania'], ['Finland', 'Europe'], ['France', 'Europe'],
  ['Gabon', 'Africa'], ['Georgia', 'Asia'], ['Germany', 'Europe'], ['Ghana', 'Africa'],
  ['Greece', 'Europe'], ['Guatemala', 'Americas'], ['Guinea', 'Africa'], ['Haiti', 'Americas'],
  ['Honduras', 'Americas'], ['Hungary', 'Europe'], ['Iceland', 'Europe'], ['India', 'Asia'],
  ['Indonesia', 'Asia'], ['Iran', 'Asia'], ['Iraq', 'Asia'], ['Ireland', 'Europe'],
  ['Israel', 'Asia'], ['Italy', 'Europe'], ['Jamaica', 'Americas'], ['Japan', 'Asia'],
  ['Jordan', 'Asia'], ['Kazakhstan', 'Asia'], ['Kenya', 'Africa'], ['Kuwait', 'Asia'],
  ['Kyrgyzstan', 'Asia'], ['Laos', 'Asia'], ['Latvia', 'Europe'], ['Lebanon', 'Asia'],
  ['Liberia', 'Africa'], ['Libya', 'Africa'], ['Lithuania', 'Europe'], ['Luxembourg', 'Europe'],
  ['Madagascar', 'Africa'], ['Malawi', 'Africa'], ['Malaysia', 'Asia'], ['Maldives', 'Asia'],
  ['Mali', 'Africa'], ['Malta', 'Europe'], ['Mexico', 'Americas'], ['Moldova', 'Europe'],
  ['Monaco', 'Europe'], ['Mongolia', 'Asia'], ['Montenegro', 'Europe'], ['Morocco', 'Africa'],
  ['Mozambique', 'Africa'], ['Myanmar', 'Asia'], ['Namibia', 'Africa'], ['Nepal', 'Asia'],
  ['Netherlands', 'Europe'], ['New Zealand', 'Oceania'], ['Nicaragua', 'Americas'],
  ['Niger', 'Africa'], ['Nigeria', 'Africa'], ['North Korea', 'Asia'], ['North Macedonia', 'Europe'],
  ['Norway', 'Europe'], ['Oman', 'Asia'], ['Pakistan', 'Asia'], ['Panama', 'Americas'],
  ['Papua New Guinea', 'Oceania'], ['Paraguay', 'Americas'], ['Peru', 'Americas'],
  ['Philippines', 'Asia'], ['Poland', 'Europe'], ['Portugal', 'Europe'], ['Qatar', 'Asia'],
  ['Romania', 'Europe'], ['Russia', 'Europe'], ['Rwanda', 'Africa'], ['Samoa', 'Oceania'],
  ['Saudi Arabia', 'Asia'], ['Senegal', 'Africa'], ['Serbia', 'Europe'], ['Singapore', 'Asia'],
  ['Slovakia', 'Europe'], ['Slovenia', 'Europe'], ['Somalia', 'Africa'], ['South Africa', 'Africa'],
  ['South Korea', 'Asia'], ['South Sudan', 'Africa'], ['Spain', 'Europe'], ['Sri Lanka', 'Asia'],
  ['Sudan', 'Africa'], ['Sweden', 'Europe'], ['Switzerland', 'Europe'], ['Syria', 'Asia'],
  ['Taiwan', 'Asia'], ['Tajikistan', 'Asia'], ['Tanzania', 'Africa'], ['Thailand', 'Asia'],
  ['Togo', 'Africa'], ['Tonga', 'Oceania'], ['Trinidad and Tobago', 'Americas'],
  ['Tunisia', 'Africa'], ['Turkey', 'Asia'], ['Turkmenistan', 'Asia'], ['Uganda', 'Africa'],
  ['Ukraine', 'Europe'], ['United Arab Emirates', 'Asia'], ['United Kingdom', 'Europe'],
  ['United States', 'Americas'], ['Uruguay', 'Americas'], ['Uzbekistan', 'Asia'],
  ['Vanuatu', 'Oceania'], ['Venezuela', 'Americas'], ['Vietnam', 'Asia'], ['Yemen', 'Asia'],
  ['Zambia', 'Africa'], ['Zimbabwe', 'Africa'],
  ] as const
).map(([name, region], i) => ({ id: i + 1, name, region }))

let apiCallCount = 0
const listeners = new Set<() => void>()

export const getApiCallCount = (): number => apiCallCount
export const resetApiCallCount = () => {
  apiCallCount = 0
  listeners.forEach((fn) => fn())
}
// Lets the demo panel re-render when the counter changes (useSyncExternalStore).
export const subscribeApiCallCount = (fn: () => void): (() => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

const FAILURE_RATE = 0.1

export function searchCountries(
  query: string,
  { signal }: { signal?: AbortSignal } = {},
): Promise<Country[]> {
  apiCallCount++
  listeners.forEach((fn) => fn())

  const q = query.trim().toLowerCase()
  const latency = 150 + Math.random() * 1050

  console.log(`[api] → "${query}" (${Math.round(latency)}ms)`)

  return new Promise<Country[]>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }

    const timer = setTimeout(() => {
      if (Math.random() < FAILURE_RATE) {
        console.log(`[api] ✗ "${query}" failed`)
        reject(new Error('Server error (500). Please try again.'))
        return
      }
      const results = q
        ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(q))
            .sort((a, b) => {
              // prefix matches first
              const ap = a.name.toLowerCase().startsWith(q) ? 0 : 1
              const bp = b.name.toLowerCase().startsWith(q) ? 0 : 1
              return ap - bp || a.name.localeCompare(b.name)
            })
            .slice(0, 10)
        : []
      console.log(`[api] ← "${query}" (${results.length} results)`)
      resolve(results)
    }, latency)

    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      console.log(`[api] ⊘ "${query}" aborted`)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })
}
