import type { AnchorHTMLAttributes, MouseEvent } from 'react'

/**
 * In-page anchor that works under HashRouter. A plain <a href="#id"> would be read as the route "/id",
 * hit the catch-all and redirect home, so this scrolls to the element and moves focus to it instead.
 */
export default function ScrollLink({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    const el = document.getElementById(to)
    if (!el) return
    e.preventDefault()
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
    el.focus({ preventScroll: true })
  }
  return <a href={`#${to}`} onClick={go} {...rest} />
}
