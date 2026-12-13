export interface VirtualRangeInput {
  /** How many items are loaded. */
  count: number
  /** Fixed height of every row, in px. */
  itemHeight: number
  /** Height of the scroll container, in px. */
  viewportHeight: number
  /** Current scrollTop of the scroll container, in px. */
  scrollTop: number
  /** Extra rows to render above and below the visible ones. */
  overscan: number
}

export interface VirtualRange {
  /** First index to render (inclusive). */
  startIndex: number
  /** Last index to render (inclusive). -1 when count is 0. */
  endIndex: number
  /** Height of the whole list if every row were rendered. */
  totalHeight: number
}

/**
 * getVirtualRange: a PURE function, no React in here.
 *
 * Works out which rows are visible for a given scroll position, plus `overscan`
 * rows on each side.
 *
 * Example: itemHeight 80, viewportHeight 400, scrollTop 1000, overscan 2, count 1000
 *   first visible = floor(1000 / 80) = 12
 *   visible count = ceil(400 / 80)  = 5   -> rows 12..16 (plus one partly visible row)
 *   with overscan -> startIndex 10, endIndex ~19
 *
 * TODO:
 *  - Compute startIndex and endIndex from scrollTop, viewportHeight and itemHeight
 *  - Add overscan on both sides
 *  - Clamp to [0, count - 1]
 *  - Handle count === 0
 *
 * The placeholder below renders EVERY row, so the list works before you write this.
 */
export function getVirtualRange({ count, itemHeight, viewportHeight, scrollTop, overscan }: VirtualRangeInput): VirtualRange {
  if (count === 0) return { startIndex: 0, endIndex: -1, totalHeight: 0};
  const firstRow = Math.floor(scrollTop / itemHeight);
  const lastRow = Math.floor((scrollTop + viewportHeight) / itemHeight)
  const startIndex = Math.max(0, firstRow - overscan);
  const endIndex = Math.min(count -1, lastRow + overscan);
  const totalHeight = count * itemHeight;
  return { startIndex, endIndex, totalHeight }
}
