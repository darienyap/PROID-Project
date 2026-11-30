import { TIERS, type Tier } from '../data/shieldionAnswerBank'
export const pointsFor = (t: Tier) => TIERS[t].pts
/** Rotate three daily questions from the pool by calendar day (no network, no login). */
export function dailyIndexes(pool: number, date = new Date()): number[] {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
  const start = (day * 3) % pool
  return [0, 1, 2].map(i => (start + i) % pool)
}
