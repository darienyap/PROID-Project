import type { PuzzleId } from './Rooms'

/**
 * The Unsent Room's script. Kept short: every line either moves Ari's story on or lands one lesson.
 * Speakers: ari (the player's friend in the story), pip (guide), jamie (Ari's friend), narrator (scene-setting, no portrait).
 */
export type Who = 'ari' | 'pip' | 'jamie' | 'narrator'
export interface Line { who: Who; text: string }

export const ROOM_INTRO: Line[][] = [
  [
    { who: 'narrator', text: 'Ari\'s bedroom. 2:14 AM. The phone won\'t stop buzzing.' },
    { who: 'ari', text: 'Someone made a fake picture of me. It\'s going around. I can\'t tell anyone… can I?' },
    { who: 'pip', text: 'Hey Ari. I\'m here. We\'ll take this one small step at a time. Let\'s start with your phone.' },
    { who: 'pip', text: 'Oh, and see those glowing sparks on the floor? Each one hides a real safety tip. Walk over them to save them in your journal, top right!' },
  ],
  [
    { who: 'narrator', text: 'The study. Jamie just sent a link: the fake is on a forum.' },
    { who: 'ari', text: 'I want it gone NOW. Should I screenshot everything? Forward it so people know it\'s fake?' },
    { who: 'pip', text: 'Let\'s collect the receipts the safe way first. Check the laptop.' },
  ],
  [
    { who: 'narrator', text: 'The hallway. Every door leads to someone who could help.' },
    { who: 'ari', text: 'I thought I only had two choices: tell nobody, or tell everybody.' },
    { who: 'pip', text: 'There\'s a lot in between. The noticeboard has ideas.' },
  ],
  [
    { who: 'narrator', text: 'The front door. Jamie is waiting outside.' },
    { who: 'ari', text: 'I think I\'m ready. I just need a plan.' },
    { who: 'pip', text: 'Then let\'s make one together. Head to the door.' },
  ],
]

/** After each puzzle: the lesson, said by a character, plus the clue reward. */
export const OUTRO: Record<PuzzleId, Line[]> = {
  phone: [{ who: 'ari', text: 'Sent. Jamie replied so fast… and so kindly.' }, { who: 'pip', text: 'That first message is the bravest part. You found a clue card!' }],
  mirror: [{ who: 'ari', text: 'I didn\'t make that picture. Someone else chose to make it and share it.' }, { who: 'pip', text: 'Exactly. The blame is theirs, not yours. Another clue card!' }],
  evidence: [{ who: 'pip', text: 'Link, account name, dates. Those are your receipts. Never spread the image itself.' }, { who: 'ari', text: 'Got it. Proof, not reposts.' }],
  drawer: [{ who: 'ari', text: 'So many myths. "It has to be serious enough"… nope.' }, { who: 'pip', text: 'If it bothers you, it matters. Clue card collected!' }],
  board: [{ who: 'ari', text: 'Jamie. The school counsellor. SHECARES. Way more people than I thought.' }, { who: 'pip', text: 'You don\'t have to start with the scariest one. Clue card!' }],
  laptop: [{ who: 'jamie', text: 'Hey. Whatever it is, I believe you. I\'m not going anywhere.' }, { who: 'ari', text: '…Thank you. That actually helps a lot.' }],
}

/** Once both clue cards in a room are found. */
export const ROOM_READY: Line[] = [{ who: 'pip', text: 'Both clue cards found! Walk to the door and enter the code.' }]

/** Hidden sparks: walk over one to collect a real safety tip for the journal. 3 per room. */
export interface Spark { id: string; x: number; y: number; tip: string }
export const SPARKS: Spark[][] = [
  [
    { id: 's1', x: 30, y: 74, tip: 'Deepfakes and sextortion are never the victim\'s fault.' },
    { id: 's2', x: 90, y: 90, tip: 'Feeling frozen or numb is a normal stress reaction, not weakness.' },
    { id: 's3', x: 140, y: 72, tip: 'You can ask a friend to sit with you while you report.' },
  ],
  [
    { id: 's4', x: 40, y: 50, tip: 'A strong report has the link, the account name and the date.' },
    { id: 's5', x: 98, y: 88, tip: 'Never forward intimate images, even to "warn" people.' },
    { id: 's6', x: 120, y: 46, tip: 'Many platforms have a special report option for intimate images.' },
  ],
  [
    { id: 's7', x: 62, y: 30, tip: 'Under 18? A trusted adult or school counsellor can help you report.' },
    { id: 's8', x: 82, y: 90, tip: 'SHECARES@SCWO and AWARE SACC offer free, confidential support.' },
    { id: 's9', x: 132, y: 48, tip: 'Supporting a friend: believe them, don\'t blame, go at their pace.' },
  ],
  [
    { id: 's10', x: 40, y: 62, tip: 'The Online Safety Commission can act on intimate image abuse, including AI fakes.' },
    { id: 's11', x: 122, y: 62, tip: 'In immediate danger? Call 999.' },
    { id: 's12', x: 80, y: 48, tip: 'One conversation doesn\'t have to fix everything.' },
  ],
]
export const ALL_SPARKS = SPARKS.flat()

/** Where sparks can appear. Each run picks 3 of these 5 per room (seeded), so exploring stays fresh on replays. */
export const SPARK_SPOTS: [number, number][][] = [
  [[30, 74], [90, 90], [140, 72], [60, 40], [120, 88]],
  [[40, 50], [98, 88], [120, 46], [70, 74], [148, 32]],
  [[62, 30], [82, 90], [132, 48], [30, 62], [120, 86]],
  [[40, 62], [122, 62], [80, 48], [65, 80], [140, 40]],
]
export function sparksFor(stage: number, seed: number): Spark[] {
  const spots = SPARK_SPOTS[stage].map((p, i) => ({ p, k: (Math.imul(seed + i * 7919, 2654435761) >>> 0) % 1000 })).sort((a, b) => a.k - b.k)
  return SPARKS[stage].map((sp, i) => ({ ...sp, x: spots[i].p[0], y: spots[i].p[1] }))
}

/** What the objective tracker says for each step. */
export const OBJECTIVE: Record<PuzzleId | 'door' | 'final', string> = {
  phone: 'Text Jamie on the phone', mirror: 'Look in the mirror', evidence: 'Sort the receipts on the laptop', drawer: 'Bust the myths in the drawer',
  board: 'Read the noticeboard', laptop: 'Message Jamie on the tablet', door: 'Unlock the door with your clue cards', final: 'Open the front door',
}

