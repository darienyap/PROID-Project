import type { ActionId } from './actions'
import type { Progress } from '../hooks/useProgress'

/** Everything Pip says, kept in one place so the voice stays consistent. Pip is warm, short and never preachy. */

/** Shown at the top of each game (GameHeader). `again` is used once the game has been completed. */
export const PIP_INTRO: Record<ActionId, { first: string; again: string }> = {
  boundaries: { first: "This phone is fake, but the tricks are real. Let's spot the red flags together! 🚩", again: 'Back for more? Try making **different choices** this time and see what changes.' },
  think: { first: "No wrong vibes here. Just type what comes to mind, and I'll help you **think one step further**. 🧠", again: 'Ready to beat your best? Try **timed mode** or today\'s daily challenge!' },
  report: { first: "Reporting can feel confusing. I'll walk you through **where to go and what happens next**. 🧭", again: 'There are **4 fictional cases**. Have you explored them all?' },
  support: { first: "Take this one slow. There's no timer, and you can skip anything. I'm right here. 💗", again: 'Welcome back to the room. Try **different replies** with Jamie this time.' },
}

/** Pip's one-liner for each of the four actions (Four Actions page). */
export const PIP_ACTION: Record<ActionId, string> = {
  boundaries: 'Your boundaries are yours. **Blocking, restricting and saying no** are all valid moves!',
  think: 'Before you forward, post or react, I always ask: **"Who could this hurt?"**',
  report: "Reporting isn't snitching. It's **protecting people**, and it can be done quietly.",
  support: "You don't need perfect words. **\"I believe you\"** is a great start.",
}

/** Pip's "remix" offer on each completion screen. */
export const PIP_REMIX: Record<ActionId, { text: string; to?: string; label?: string }> = {
  boundaries: { text: 'Remix challenge: replay and try **blocking before you reply**. Does the story change?' },
  think: { text: 'Remix challenge: try the **daily challenge** for new questions every day.', to: '/shieldion', label: 'Daily challenge' },
  report: { text: 'Remix challenge: there are more fictional cases. Can you **explore all four**?' },
  support: { text: 'Remix challenge: revisit the room and pick **different replies** to see how Jamie reacts.' },
}

/** Pip's accessory for each badge, so the mascot levels up as you go. */
export const PIP_GEAR: Record<ActionId | 'champion', string> = {
  boundaries: 'a hero cape', think: 'smart glasses', report: 'a reporter star', support: 'a friendship bow', champion: 'a golden crown',
}

/** Side quests unlock after a game is finished, so there's a reason to come back. */
export interface Quest { id: string; label: string; to: string; need?: ActionId; goal: number; have: (p: Progress) => number }
export const QUESTS: Quest[] = [
  { id: 'sim2', label: 'Replay the Social Simulator with different choices', to: '/simulator', need: 'boundaries', goal: 2, have: p => p.optional.redesign },
  { id: 'daily3', label: 'Clear 3 SHIELDION daily challenges', to: '/shieldion', need: 'think', goal: 3, have: p => p.optional.daily },
  { id: 'cases', label: 'Explore all 4 Safety Guard cases', to: '/safety-guard', need: 'report', goal: 4, have: p => p.optional.cases.length },
  { id: 'scan', label: 'Try the Safety Guard message scanner', to: '/safety-guard', need: 'report', goal: 1, have: p => p.optional.scanner },
  { id: 'perfect', label: 'Score 4/4 on "Would you spot it?"', to: '/', goal: 4, have: p => p.spotit.best },
  { id: 'streak', label: "Keep a 3-day streak on Pip's daily check-in", to: '/dashboard', goal: 3, have: p => p.daily.best },
]

/** Local date as YYYY-MM-DD. */
export const today = (d = new Date()) => d.toLocaleDateString('en-CA')
export const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d) }
