import { ACTIONS, type ActionId } from '../data/actions'
const PATH = 'M100 8 L18 38 V112 C18 168 52 208 100 232 C148 208 182 168 182 112 V38 Z'
interface Props { done: Record<ActionId, boolean>; selected?: ActionId | null; onSelect?: (id: ActionId) => void; size?: number; allActive?: boolean }
// four quadrants: TL teal, TR violet, BL coral, BR pink
// x/y: quadrant rect origin. cx: centre of the *visible* part of the quadrant (the shield outline clips the outer edges),
// ny: number baseline, cy: tick start. Bottom quadrants sit higher and further in because the shield tapers to a point.
const Q: Record<ActionId, { x: number; y: number; cx: number; ny: number; cy: number }> = {
  boundaries: { x: 0, y: 0, cx: 60, ny: 72, cy: 90 },
  think: { x: 100, y: 0, cx: 140, ny: 72, cy: 90 },
  report: { x: 0, y: 120, cx: 64, ny: 154, cy: 170 },
  support: { x: 100, y: 120, cx: 136, ny: 154, cy: 170 },
}
export default function ShieldProgress({ done, selected, onSelect, size = 260, allActive }: Props) {
  return (
    <svg viewBox="0 0 200 240" width={size} height={size * 1.2} role="group" aria-label="Digital shield with four segments" className="max-w-full drop-shadow-[0_0_30px_rgba(240,107,176,.3)]">
      <defs><clipPath id={`sc${size}`}><path d={PATH} /></clipPath></defs>
      <g clipPath={`url(#sc${size})`}>
        {ACTIONS.map(a => {
          const on = done[a.id] || allActive
          const q = Q[a.id]
          const sel = selected === a.id
          return (
            <g key={a.id} role={onSelect ? 'button' : undefined} tabIndex={onSelect ? 0 : undefined}
              aria-label={`${a.name}: ${on ? 'activated' : 'not yet activated'}`} aria-pressed={onSelect ? sel : undefined}
              onClick={() => onSelect?.(a.id)} onKeyDown={e => { if (onSelect && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelect(a.id) } }}
              className={onSelect ? 'cursor-pointer outline-none focus-visible:[&>rect]:stroke-white' : ''}>
              <rect x={q.x} y={q.y} width={100} height={120} fill={a.hex} fillOpacity={on ? 1 : sel ? 0.4 : 0.16} className="transition-all duration-500" stroke="#2E1F4F" strokeOpacity={sel ? 1 : 0} strokeWidth={3} />
              <text x={q.cx} y={q.ny} textAnchor="middle" fontSize="28" fontWeight="800" fill={on ? "#FFFFFF" : "#2E1F4F"} fillOpacity={on ? 1 : 0.7} fontFamily="Fredoka, sans-serif">{a.n}</text>
              {on && <path d={`M${q.cx - 12} ${q.cy} l8 8 l16 -18`} stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" className="animate-pop" />}
            </g>
          )
        })}
      </g>
      <path d={PATH} fill="none" stroke="#2E1F4F" strokeOpacity=".75" strokeWidth="4" strokeLinejoin="round" />
      <path d="M100 8 V232 M18 120 H182" stroke="#FFFFFF" strokeWidth="4" clipPath={`url(#sc${size})`} />
    </svg>
  )
}
