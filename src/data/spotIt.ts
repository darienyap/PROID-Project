/**
 * Fictional, non-explicit messages for a 30-second "would you spot it?" warm-up on the Home page.
 * To add one: { from: 'who sent it', text: 'the message', flag: true (red flag) or false (okay), why: 'reason, **bold** the key idea' }
 */
export interface Round { from: string; text: string; flag: boolean; why: string }
export const ROUNDS: Round[] = [
  { from: 'Jamie (classmate)', text: 'eh u coming for study sesh later? i chope seat for u', flag: false,
    why: '**Totally normal.** No pressure, nothing private asked, and it is easy to say no.' },
  { from: 'user_88213', text: 'saw ur ig stories, ur so cute 😏 add me on tele. dont tell ur friends ok', flag: true,
    why: '**Secrecy and moving you to a private app** are classic warning signs, especially from a stranger.' },
  { from: 'Rina (groupmate)', text: 'can i post the group pic from yesterday? wanna check u ok with it first', flag: false,
    why: '**Asking before posting** is exactly what respect looks like online.' },
  { from: 'n1ght.v1b3s_7', text: 'just one more pic la. if not i share the one u sent before', flag: true,
    why: '**This is a threat**, a form of sextortion. It is never your fault, and you can get help.' },
  { from: 'Wei Jie (CCA friend)', text: 'hey u ok? u seemed quiet at training today. no need to explain if u dont want', flag: false,
    why: '**A no-pressure check-in.** It shows care and lets you decide how much to share.' },
  { from: 'talentscout.sg', text: 'ur look is perfect for our modelling gig 💸 just send a few private pics first, dont tell ur parents', flag: true,
    why: '**Too-good-to-be-true offers plus secrecy** are a common way to pressure people into sending images.' },
  { from: 'Mum', text: 'u reach home already? dinner at 7 ok', flag: false,
    why: '**Normal family check-in.** Nothing private asked and no pressure.' },
  { from: 'Jonathan (ex)', text: 'if u really loved me u would send ur location every hour', flag: true,
    why: '**Guilt and constant tracking** are a form of control, not love. Healthy relationships respect boundaries.' },
  { from: 'xx_v3n0m', text: 'ur 16 right? im 25 but age is just a number 😉 lets keep this between us', flag: true,
    why: '**An older stranger asking for secrecy** is a key grooming warning sign. Tell someone you trust.' },
  { from: 'Y2 project group', text: 'pls upload ur slides to the drive by fri ya, thanks all 🙏', flag: false,
    why: '**Ordinary group chat.** A clear, reasonable request with no pressure.' },
  { from: 'kai_lim', text: 'lol someone sent rina\'s private pic in the class chat 😂 should i fwd to the other group?', flag: true,
    why: '**Sharing someone\'s private image without consent** causes real harm. Don\'t forward it. Report it instead.' },
  { from: 'Aisha (friend)', text: 'i took a funny vid of u at the party, ok if i post it? can delete if u dont like', flag: false,
    why: '**Asking first and offering to delete** respects your say over your own image.' },
]
