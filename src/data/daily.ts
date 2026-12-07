import type { ActionId } from './actions'

/**
 * Daily "What would you do?" scenarios. One a day by date, so everyone sees the same one (good for "did you get today's?" chats).
 * Each option shows a likely consequence, not just right/wrong, and players can try the other options after.
 * All fictional and non-explicit. To add one, copy a block. 14+ keeps two weeks without repeats; more is better.
 */
export type Verdict = 'good' | 'okay' | 'risky'
export interface DailyOpt { t: string; v: Verdict; then: string }
export interface Daily { id: string; theme: string; action: ActionId; from: string; msg: string; context: string; opts: DailyOpt[] }

export const DAILY: Daily[] = [
  { id: 'd1', theme: 'Sextortion', action: 'report', from: 'unknown_acc_02', msg: 'i have ur pics. send $200 by tonight or everyone on ur follow list sees them', context: 'A stranger messages Sam out of nowhere.',
    opts: [
      { t: 'Pay quickly so it goes away', v: 'risky', then: 'Paying usually leads to **more demands**, not fewer. It shows the scammer you will pay.' },
      { t: 'Stop replying, screenshot the chat and account, then report and tell someone trusted', v: 'good', then: '**Receipts, report, support.** Platforms and police deal with sextortion often, and you are not in trouble for asking for help.' },
      { t: 'Argue back and call their bluff', v: 'okay', then: 'Understandable, but engaging gives them **more to work with**. Going quiet and reporting is safer.' },
    ] },
  { id: 'd2', theme: 'Group chats', action: 'think', from: 'Class 2B chat', msg: 'lmaooo who is this 😂 [someone\'s private photo] fwd to the cca grp', context: 'Someone drops a private photo of a classmate into the class chat.',
    opts: [
      { t: 'Forward it, everyone is already seeing it', v: 'risky', then: 'Each forward **multiplies the harm** and may break the law. "Everyone else did" does not change that.' },
      { t: 'Don\'t forward. Report the message and check on the classmate privately', v: 'good', then: 'You **stop the spread** and the person knows someone is on their side. That matters a lot.' },
      { t: 'Just leave the chat quietly', v: 'okay', then: 'Better than forwarding, but the photo **keeps spreading**. A quick report helps more.' },
    ] },
  { id: 'd3', theme: 'Boundaries', action: 'boundaries', from: 'Ryan (dating app)', msg: 'we matched 2 days ago and ur still not sending pics? thought u were different 🙄', context: 'Mel has been chatting with a match for two days.',
    opts: [
      { t: 'Send one so he stops being upset', v: 'risky', then: 'Guilt is a **pressure tactic**. Once sent, you lose control of where an image goes.' },
      { t: 'Say "not comfortable, that\'s a no" and unmatch if he keeps pushing', v: 'good', then: 'A clear **no** is enough. Someone who respects you won\'t keep pushing.' },
      { t: 'Ignore it and keep chatting like normal', v: 'okay', then: 'You don\'t owe a reply, but if pressure **keeps coming**, it\'s worth unmatching or reporting.' },
    ] },
  { id: 'd4', theme: 'Supporting a friend', action: 'support', from: 'Jo (best friend)', msg: 'someone made a fake pic of me... i feel so gross. pls dont tell anyone', context: 'Your best friend messages you late at night.',
    opts: [
      { t: '"Omg how did that even happen? Did you send something?"', v: 'risky', then: 'Questions like this can sound like **blame**. Jo did nothing wrong. Whoever made the fake did.' },
      { t: '"I\'m so sorry. It\'s not your fault. I\'m here, want to figure out next steps together?"', v: 'good', then: '**Belief and no blame** first. Then offering to help with reporting, at Jo\'s pace.' },
      { t: '"Just ignore it, people will forget"', v: 'okay', then: 'Meant kindly, but it can feel **dismissive**. Fakes can spread. Reporting options exist.' },
    ] },
  { id: 'd5', theme: 'Grooming signs', action: 'boundaries', from: 'coach_mike_sg', msg: 'ur so mature for 16. our chats are special, dont tell ur parents ok? theyll overreact', context: 'An adult "coach" Sam met online.',
    opts: [
      { t: 'Keep it secret, he\'s been really nice', v: 'risky', then: 'Flattery plus **secrecy** is a classic grooming pattern. Safe adults don\'t ask you to hide chats.' },
      { t: 'Tell a trusted adult and stop the private chats', v: 'good', then: 'Breaking the secrecy **breaks the pattern**. You\'re not in trouble for telling.' },
      { t: 'Ask him why it has to be secret', v: 'okay', then: 'Good instinct to question it, but he may just **explain it away**. Tell someone you trust.' },
    ] },
  { id: 'd6', theme: 'Deepfakes', action: 'think', from: 'tiktok comment', msg: 'bro use this app to make anyone into 🔥 pics, try it on ur crush lol', context: 'A "funny" app ad appears in the comments.',
    opts: [
      { t: 'Try it on a friend\'s photo, it\'s just a joke', v: 'risky', then: 'Sexual deepfakes cause **real harm**, even when fake, and making them can be an offence.' },
      { t: 'Report the comment and scroll on', v: 'good', then: 'You help **stop it spreading** and keep it off other people\'s feeds.' },
      { t: 'Reply "this is gross" and move on', v: 'okay', then: 'Calling it out helps set norms. **Reporting too** gets it actually removed.' },
    ] },
  { id: 'd7', theme: 'Harassment', action: 'report', from: '@xx_anon', msg: '(4th comment today) still waiting for u to post more of that bikini pic 😏', context: 'The same account keeps commenting on Ari\'s posts.',
    opts: [
      { t: 'Delete my photos so it stops', v: 'okay', then: 'You can if you want to, but it\'s **not your fault** and you shouldn\'t have to. Other tools exist.' },
      { t: 'Restrict or block, screenshot the comments, and report the account', v: 'good', then: '**Control your space and leave a record.** Repeated harassment is what reports are for.' },
      { t: 'Reply with a roast so they stop', v: 'risky', then: 'It might feel good, but it often **fuels** harassers and pulls you into more of it.' },
    ] },
  { id: 'd8', theme: 'Bystanders', action: 'support', from: 'Gaming squad VC', msg: '"lol shes only good cos she\'s a girl, show us ur face 😂"', context: 'Your squad keeps making comments at the only girl in the voice chat.',
    opts: [
      { t: 'Laugh along so it\'s not awkward', v: 'risky', then: 'Laughing tells everyone it\'s **acceptable**, and leaves her feeling alone.' },
      { t: 'Say "bro chill, not cool" and message her after', v: 'good', then: 'Small interruptions **shift the vibe**, and checking in shows she isn\'t alone.' },
      { t: 'Stay quiet but report it after', v: 'okay', then: 'Reporting helps. A **quick word in the moment** helps too, if it feels safe.' },
    ] },
  { id: 'd9', theme: 'Privacy', action: 'boundaries', from: 'Snap Map', msg: 'random_guy_99 viewed your location 3 times today', context: 'Your location sharing is on for "Friends", including people you added but don\'t know.',
    opts: [
      { t: 'Leave it, it\'s just a map', v: 'risky', then: 'Location tells strangers **where you are**. That\'s a real safety risk.' },
      { t: 'Turn on Ghost Mode and clean up who\'s on my friends list', v: 'good', then: 'You decide **who knows where you are**. A 30-second change with a big effect.' },
      { t: 'Remove only that one person', v: 'okay', then: 'A good start, but **checking settings** covers everyone else too.' },
    ] },
  { id: 'd10', theme: 'Consent', action: 'think', from: 'Dan', msg: 'my ex sent me pics when we dated. we broke up, can i show the guys? its mine now right', context: 'A friend asks you this over text.',
    opts: [
      { t: '"Yeah, she sent it to you"', v: 'risky', then: 'Consent to send is **not consent to share**. Sharing could break the law and cause real harm.' },
      { t: '"No bro. She trusted you. Delete them and don\'t share"', v: 'good', then: 'You protect someone who **isn\'t in the room** and keep Dan from doing serious harm.' },
      { t: '"Your call I guess"', v: 'okay', then: 'Staying neutral leaves it up to chance. A **clear no** from a friend carries weight.' },
    ] },
  { id: 'd11', theme: 'Reporting', action: 'report', from: 'Ari', msg: 'i reported it on the app but its still up after 3 days. guess nothing works', context: 'Ari\'s platform report hasn\'t worked yet.',
    opts: [
      { t: '"Ya platforms never do anything"', v: 'okay', then: 'Fair frustration, but there **are other routes** after a platform report.' },
      { t: '"There are more options. The Online Safety Commission can step in for some harms. Want to look together?"', v: 'good', then: 'A platform report is **step one, not the end**. Some harms can go further, and support helps.' },
      { t: '"Just post about it to call them out"', v: 'risky', then: 'Public call-outs can **spread the content** and draw more attention to it.' },
    ] },
  { id: 'd12', theme: 'Too-good offers', action: 'think', from: 'brand.collab.sg', msg: 'ur perfect for our ambassador program 💸 $500/wk! just need a few private pics for our "portfolio"', context: 'A DM to Priya\'s IG.',
    opts: [
      { t: 'Send some, $500 is a lot', v: 'risky', then: 'Real brands **never** need private pics. This is a common trap that ends in threats.' },
      { t: 'Block and report the account', v: 'good', then: '**Too good to be true plus private pics** means a scam. Reporting helps protect others.' },
      { t: 'Ask for their company website first', v: 'okay', then: 'Checking is smart, but fake sites are easy to make. **Private pics = no** regardless.' },
    ] },
  { id: 'd13', theme: 'Supporting a friend', action: 'support', from: 'Kai', msg: 'idk if i shld report it. its probably not that serious and ppl will think im overreacting', context: 'Kai has been getting unwanted sexual messages.',
    opts: [
      { t: '"Ya maybe just ignore it"', v: 'okay', then: 'Kai can choose, but this may **confirm the fear**. If it bothers Kai, it counts.' },
      { t: '"If it bothers you, it counts. I can sit with you while you report it"', v: 'good', then: 'You **validate** Kai and make the next step less scary by doing it together.' },
      { t: '"Ya people might say you\'re dramatic"', v: 'risky', then: 'This feeds the **fear of being judged**, one of the biggest reasons people don\'t report.' },
    ] },
  { id: 'd14', theme: 'Sextortion', action: 'support', from: 'Leon (classmate)', msg: 'bro i messed up. sent pics to someone and now theyre asking for money. dont tell anyone', context: 'Leon pulls you aside after class.',
    opts: [
      { t: '"Why would you send that?? That\'s so dumb"', v: 'risky', then: 'Shame makes people **hide and pay**. The blackmailer is the one doing wrong.' },
      { t: '"You\'re not in trouble with me. Don\'t pay. Let\'s screenshot and tell someone who can help"', v: 'good', then: '**No shame, don\'t pay, get help.** That gives Leon the best way out.' },
      { t: '"Just pay them and it\'ll end"', v: 'risky', then: 'Paying rarely ends it. It usually leads to **more demands**.' },
    ] },
]

/** Today's scenario, the same for everyone on the same date. */
export function todaysDaily(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5)
  return DAILY[((day % DAILY.length) + DAILY.length) % DAILY.length]
}
