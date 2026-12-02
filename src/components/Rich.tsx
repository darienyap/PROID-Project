import { Fragment } from 'react'

/** Key reporting terms that are always worth spotting in Safety Guard explanations. */
export const REPORT_KEYS = /(call 999|Online Safety Commission|\bOSC\b|\bpolice\b|within 24 hours|no outcome is guaranteed|not guaranteed|never guaranteed|not a reporting authority|report reference(?: number)?|not (?:Sam's|your|their) fault|report(?:ed)? directly)/gi

/**
 * Renders text with **double-asterisk** phrases in bold.
 * Pass `keys` to also bold any matches of that regex (it must have one capture group and the g flag).
 */
export default function Rich({ text, keys, className = 'font-bold text-white' }: { text: string; keys?: RegExp; className?: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return <>{parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <b key={i} className={className}>{part.slice(2, -2)}</b>
    if (!keys) return <Fragment key={i}>{part}</Fragment>
    return <Fragment key={i}>{part.split(keys).map((s, j) => j % 2 ? <b key={j} className={className}>{s}</b> : s)}</Fragment>
  })}</>
}
