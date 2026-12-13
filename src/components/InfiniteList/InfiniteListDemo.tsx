import { useEffect, useState, useSyncExternalStore } from 'react'
import InfiniteList from './InfiniteList'
import {
  fetchFeedPage,
  getFeedCallCount,
  resetFeedCallCount,
  subscribeFeedCallCount,
  TOTAL_ITEMS,
} from '../../api/mockFeed'
import type { FeedItem } from '../../types/feed'

const ITEM_HEIGHT = 80

export default function InfiniteListDemo() {
  const [virtualized, setVirtualized] = useState(false)
  const apiCalls = useSyncExternalStore(subscribeFeedCallCount, getFeedCallCount)

  // Counts the rows actually in the DOM, so you can see virtualization working.
  const [domRows, setDomRows] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => {
      setDomRows(document.querySelectorAll('.il .il-row').length)
    }, 300)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="demo">
      <h2>Infinite scroll + virtualization</h2>
      <p>Spec: <code>src/components/InfiniteList/PROBLEM.md</code>. Open the console to see API logs.</p>

      <label>
        <input
          type="checkbox"
          checked={virtualized}
          onChange={(e) => {
            setVirtualized(e.target.checked)
            resetFeedCallCount()
          }}
        />{' '}
        Virtualized (Part 2)
      </label>

      {/* key: switching mode remounts the list, so it starts again from page 1 */}
      <InfiniteList<FeedItem>
        key={virtualized ? 'virtual' : 'plain'}
        fetchPage={fetchFeedPage}
        getKey={(item) => item.id}
        itemHeight={ITEM_HEIGHT}
        height={480}
        overscan={5}
        virtualized={virtualized}
        renderItem={(item) => (
          <article className="feed-card">
            <h3>{item.title} · {item.author}</h3>
            <p>{item.body}</p>
          </article>
        )}
      />

      <div className="demo-panel" style={{ marginTop: 16 }}>
        <div>
          API calls: <strong>{apiCalls}</strong>{' '}
          <button type="button" onClick={resetFeedCallCount}>reset</button>
        </div>
        <div>Rows in the DOM: <strong>{domRows}</strong></div>
        <div>Total items on the server: {TOTAL_ITEMS}</div>
      </div>
    </div>
  )
}
