export type Slot = { at: Date; userId: string }

const DAY = 24 * 60 * 60 * 1000

/**
 * Publish time and account for every post.
 * perDay is a cycle: [50, 100, 200] means 50 on day 1, 100 on day 2, 200 on day 3, then 50 again.
 * Gaps inside a day are irregular and always add up to 24 hours.
 */
export function planSchedule(total: number, perDay: number[], userIds: string[], start: Date, uneven: boolean) {
  const slots: Slot[] = []
  let days = 0
  let previous = ''
  while (slots.length < total) {
    const quota = perDay[days % perDay.length]
    const n = Math.min(quota, total - slots.length)
    const gaps = Array.from({ length: quota }, () => 0.2 + Math.random() * 1.6)
    const sum = gaps.reduce((a, b) => a + b, 0)
    const shares = userIds.map(() => 0.2 + Math.random())
    let passed = 0
    for (let i = 0; i < n; i++) {
      let userId = userIds[slots.length % userIds.length]
      if (uneven) {
        // weighted pick, never the same account twice in a row
        const open = userIds.map((id, k) => ({ id, share: shares[k] })).filter((u) => userIds.length < 2 || u.id !== previous)
        let r = Math.random() * open.reduce((a, u) => a + u.share, 0)
        userId = (open.find((u) => (r -= u.share) <= 0) || open[open.length - 1]).id
      }
      previous = userId
      slots.push({ at: new Date(start.getTime() + days * DAY + (passed / sum) * DAY), userId })
      passed += gaps[i]
    }
    days++
  }
  return { slots, days }
}
