export interface Indicator { id: string; label: string; patterns: RegExp[]; why: string; response: string }
export const INDICATORS: Indicator[] = [
  { id:'coerce', label:'Sexual coercion or pressure', patterns:[/\bif you (really )?(like|love|trust) me\b/i, /\byou (owe|have to|must|need to)\b.*\b(pic|photo|send|show)/i, /\bjust (one|a) (pic|photo|picture)\b/i, /\bdon.?t be (like that|shy|boring)\b/i],
    why:'Pressure, guilt or "just one" requests try to override a no. Consent that is pressured is not consent.', response:'You can say no once, clearly, and stop replying. You owe no explanation.' },
  { id:'threat', label:'Threat to share intimate content', patterns:[/\b(will|gonna|going to|i.?ll)\b.*\b(send|post|share|leak|show|expose)\b.*\b(pic|photo|image|video|friends|followers|contacts|family|everyone)/i, /\bunless you\b/i, /\bor (else )?i.?ll\b/i],
    why:'Threatening to expose images is used to control people. It can be a crime, and the person threatening is responsible.', response:'Avoid complying, avoid paying, and consider the police. Record usernames and links, and tell someone you trust.' },
  { id:'request', label:'Unwanted sexual request', patterns:[/\bsend (me )?(a )?(pic|photo|picture|nudes?)\b/i, /\bshow me (your|ur)\b/i, /\bwanna (hook up|get naughty)\b/i, /\bsend nudes\b/i],
    why:'Asking a person you barely know for sexual content, especially with no sign of interest, is unwanted.', response:'You can ignore, restrict, block or report. You do not have to reply.' },
  { id:'secret', label:'Secrecy request', patterns:[/\bdon.?t tell (anyone|anybody|your)\b/i, /\bkeep (it|this) (a )?secret\b/i, /\bour (little )?secret\b/i, /\bjust between us\b/i, /\bdelete (this|the chat|these)\b/i],
    why:'Secrecy isolates people, and it is a common warning sign in grooming and manipulation.', response:'You can tell someone you trust. Safe people do not need secrecy.' },
  { id:'repeat', label:'Repeated unwanted messages', patterns:[/\bagain\b/i, /\bwhy (aren.?t|are you not|won.?t) you (replying|reply|answering)\b/i, /\bi (told|asked) you\b/i, /\bstop ignoring\b/i, /\bkeep (messaging|texting)\b/i],
    why:'Repeated contact after no response or after being told to stop is a pattern of harassment.', response:'Block or restrict, report to the platform and keep a record of dates.' },
]
export interface ScanResult { hits: { ind: Indicator; matches: string[] }[] }
export function scan(text: string): ScanResult {
  const hits: ScanResult['hits'] = []
  for (const ind of INDICATORS) {
    const m: string[] = []
    for (const re of ind.patterns) { const r = text.match(new RegExp(re.source, 'gi')); if (r) m.push(...r) }
    if (m.length) hits.push({ ind, matches: [...new Set(m.map(x => x.trim()))].slice(0, 3) })
  }
  return { hits }
}
export const SAMPLES: { id: string; label: string; text: string }[] = [
  { id:'s1', label:'Fictional message 1', text:'hey cutie 😏 send me a pic so i know ur real. dont tell anyone ok? just one pic' },
  { id:'s2', label:'Fictional message 2', text:'send me one more or i will send the other one to your friends and followers. unless you pay by tonight' },
  { id:'s3', label:'Fictional message 3', text:'why arent you replying?? i told you i like you. its me again. stop ignoring me' },
  { id:'s4', label:'Fictional message 4 (harmless)', text:'Hi Sam! Are we still on for the project meeting at 3pm? I can bring the slides.' },
]
