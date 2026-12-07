import type { ActionId } from './actions'

/**
 * Ari's story across the four games. Each chapter maps to one row of the brief:
 * driving-question goal → IMDA action → root cause (the barrier) → what the player practises.
 * The barrier is the plot: each chapter is the next thing that goes wrong for Ari, and the ending
 * answers the driving question for that barrier in the player's own words ("Now I know…").
 */
export interface ChatLine { from: string; text: string; me?: boolean; note?: string }
export interface Chapter {
  n: number; title: string; mins: number
  goal: string          // which part of the driving question
  barrier: string       // the root cause, in plain words
  practise: string      // what the player actually does
  previously: string    // recap shown at the start
  now: string           // the chapter's answer to the driving question, first person
  cliff: { lead: string; chat: ChatLine[] }  // the hook into the next chapter
}

export const CHAPTERS: Record<ActionId, Chapter> = {
  boundaries: {
    n: 1, title: 'The Message Request', mins: 10, goal: 'Protecting yourself',
    barrier: 'Apps make it easy for strangers to reach you',
    practise: 'Spot red flags, then use the app\'s own tools to shut it down',
    previously: 'Ari, 19, is scrolling between lectures when a message request lands from an account with no posts.',
    now: 'Now I know how to spot red flags and use the app\'s own tools to protect myself.',
    cliff: { lead: 'Ari blocked the stranger. An hour later…', chat: [
      { from: 'Mei', text: 'eh ari… isn\'t this you??' },
      { from: 'Mei', text: '[screenshot]', note: 'image hidden' },
      { from: 'Mei', text: 'it\'s going round the class chat 😬' },
    ] },
  },
  think: {
    n: 2, title: 'The Group Chat', mins: 6, goal: 'Protecting yourself and others',
    barrier: '"It\'s just a joke" makes harm feel normal',
    practise: 'Name the excuses people use, and think before you laugh, share or forward',
    previously: 'Ari blocked the stranger. Then Mei sent a screenshot: a photo of Ari is going round the class chat, and people are laughing.',
    now: 'Now I can see past \'it\'s just a joke\' and think before I laugh, share or forward.',
    cliff: { lead: 'Ari looks closer at the photo…', chat: [
      { from: 'Ari', text: 'wait. that\'s not even my photo', me: true },
      { from: 'Ari', text: 'someone made it with AI', me: true },
      { from: 'Mei', text: 'omg. it\'s on a forum now too' },
    ] },
  },
  report: {
    n: 3, title: 'The Report', mins: 8, goal: 'Reporting',
    barrier: '"Reporting won\'t make a difference"',
    practise: 'Find the right place to report, and see what happens after you do',
    previously: 'The photo is an AI fake, and it\'s spreading beyond the chat. Ari wants it gone, but isn\'t sure reporting will do anything.',
    now: 'Now I know reporting has more than one route, and where to go in Singapore.',
    cliff: { lead: 'The post is taken down. But three days later…', chat: [
      { from: 'Jamie', text: 'ari? haven\'t heard from u in 3 days' },
      { from: 'Jamie', text: 'u ok?' },
      { from: 'Ari', text: '', me: true, note: 'Seen · no reply' },
    ] },
  },
  support: {
    n: 4, title: 'The Unsent Room', mins: 12, goal: 'Seeking support',
    barrier: 'Fear of being judged or blamed',
    practise: 'Clear the self-blame, reach out, and find people who can help',
    previously: 'The post came down, but Ari feels ashamed and has stopped talking to everyone. Tonight, Ari is alone with an unsent message.',
    now: 'Now I know how to reach out, and how to be someone others can reach out to.',
    cliff: { lead: 'Ari isn\'t alone anymore.', chat: [
      { from: 'Ari', text: 'thank u for not judging me', me: true },
      { from: 'Jamie', text: 'always. ur not alone in this 💗' },
    ] },
  },
}
export const ORDER: ActionId[] = ['boundaries', 'think', 'report', 'support']
