import { Fragment } from 'react'

/** Key reporting terms that are always worth spotting in Safety Guard explanations. */
export const REPORT_KEYS = /(call 999|Online Safety Commission|\bOSC\b|\bpolice\b|within 24 hours|no outcome is guaranteed|not guaranteed|never guaranteed|not a reporting authority|report reference(?: number)?|not (?:Sam's|your|their) fault|report(?:ed)? directly)/gi

/** Core safety ideas, bolded in one-sentence explanations when `smart` is on. */
export const SAFETY_KEYS = /(not consent|consent|responsibility|pressure|boundar(?:y|ies)|loses control|in control|control(?:ling)?|accountability|no consequences|consequences|trusted (?:adult|person|friend)|someone you trust|\btrust\b|not alone|alone|support|report(?:ing|ed)?|block(?:ing|ed)?|evidence|screenshots?|permission|privacy|illegal|criminal|real harm|police|999|blam(?:e|ed|ing)|secre(?:t|cy)|warning signs?)/gi

const BOLD = /(\*\*[^*]+\*\*)/g

/**
 * `smart`: in a multi-sentence explanation, bold the shortest sentence (usually the key takeaway).
 * Hand-written **markers** always win over this.
 */
function emphasise(text: string): string {
  if (text.includes('**')) return text
  const sents = text.split(/(?<=[.!?]["”')]?)\s+/)
  if (sents.length < 2) return text
  let k = -1
  sents.forEach((s, i) => { if (s.length >= 12 && (k < 0 || s.length < sents[k].length)) k = i })
  if (k < 0) return text
  sents[k] = `**${sents[k]}**`
  return sents.join(' ')
}

/**
 * Renders text with **double-asterisk** phrases in bold.
 * `keys` bolds regex matches (one capture group, g flag). With `smart`, keys apply only to one-sentence text.
 */
export default function Rich({ text, keys, smart, className = 'font-bold text-white' }: { text: string; keys?: RegExp; smart?: boolean; className?: string }) {
  const src = smart ? emphasise(text) : text
  const useKeys = keys && !(smart && src.includes('**'))
  return <>{src.split(BOLD).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <b key={i} className={className}>{part.slice(2, -2)}</b>
    if (!useKeys) return <Fragment key={i}>{part}</Fragment>
    return <Fragment key={i}>{part.split(keys).map((s, j) => j % 2 ? <b key={j} className={className}>{s}</b> : s)}</Fragment>
  })}</>
}
