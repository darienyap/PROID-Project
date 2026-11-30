import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { Menu, X, Shield } from 'lucide-react'
import { useProgress } from '../hooks/useProgress'
import ScrollLink from './ScrollLink'
const LINKS = [
  ['/', 'Home'], ['/actions', 'Four Actions'], ['/simulator', 'Simulator'], ['/shieldion', 'SHIELDION'],
  ['/safety-guard', 'Safety Guard'], ['/safety-room', 'Unsent Room'], ['/dashboard', 'My Shield'], ['/support', 'Get Support'],
] as const
export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { p } = useProgress()
  const cls = ({ isActive }: { isActive: boolean }) => `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/85 backdrop-blur">
      <ScrollLink to="main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-ink">Skip to content</ScrollLink>
      <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold" onClick={() => setOpen(false)}>
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-teal to-violet text-ink"><Shield aria-hidden size={18} /></span>
          <span>Digital Harm Shield</span>
        </Link>
        <div className="hidden items-center gap-1 xl:flex">{LINKS.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{l}</NavLink>)}</div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold" aria-label={`${p.xp} experience points`}>{p.xp} XP</span>
          <button className="btn-ghost !px-3 xl:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}</button>
        </div>
      </nav>
      {open && <div className="grid gap-1 border-t border-white/10 bg-ink px-4 py-3 xl:hidden">{LINKS.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={cls} onClick={() => setOpen(false)}>{l}</NavLink>)}</div>}
    </header>
  )
}
