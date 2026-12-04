import { useId, type ReactNode } from 'react'
import { useProgress } from '../hooks/useProgress'

/**
 * Pip, the Digital Harm Shield mascot: a little shield buddy with a heart.
 * Moods: happy (default), wave (says hi), think (waiting for an answer), cheer (got it right / finished), oops (not quite).
 * Pip levels up: each badge earned adds an accessory (cape, glasses, star, bow, then a crown). Pass gear={false} to hide it.
 */
export type Mood = 'happy' | 'wave' | 'think' | 'cheer' | 'oops'
const PLUM = '#2E1F4F'

export default function Mascot({ mood = 'happy', size = 96, className = '', still = false, gear = true }: { mood?: Mood; size?: number; className?: string; still?: boolean; gear?: boolean }) {
  const id = useId().replace(/:/g, '')
  const { p, allDone } = useProgress()
  const has = gear ? p.done : { boundaries: false, think: false, report: false, support: false }
  const crown = gear && allDone
  const closed = mood === 'cheer'
  const look = mood === 'think' ? { x: 2.5, y: -3 } : { x: 1, y: 1.5 }
  return (
    <svg viewBox="0 0 120 130" width={size} height={size * 130 / 120} aria-hidden className={`${still ? '' : 'animate-bob'} overflow-visible ${className}`}>
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4FD8C8" /><stop offset=".55" stopColor="#8B5CF6" /><stop offset="1" stopColor="#F06BB0" /></linearGradient>
      </defs>
      {/* Boundary Builder: hero cape */}
      {has.boundaries && <path d="M26 24Q-4 78 8 120q52-16 104 0 12-42-18-96Z" fill="#12B3A4" stroke="#0B8A7E" strokeWidth="2" />}
      {/* arms (behind the body) */}
      <g fill="#8B5CF6">
        {mood === 'cheer'
          ? <><ellipse cx="14" cy="40" rx="7" ry="11" transform="rotate(-35 14 40)" /><ellipse cx="106" cy="40" rx="7" ry="11" transform="rotate(35 106 40)" /></>
          : <ellipse cx="14" cy="74" rx="7" ry="11" transform="rotate(20 14 74)" />}
        {mood === 'wave' && <g className={still ? '' : 'animate-wave'} style={{ transformOrigin: '100px 62px', transformBox: 'view-box' }}><ellipse cx="108" cy="46" rx="7" ry="12" transform="rotate(25 108 46)" /></g>}
        {(mood === 'happy' || mood === 'oops') && <ellipse cx="106" cy="74" rx="7" ry="11" transform="rotate(-20 106 74)" />}
        {mood === 'think' && <ellipse cx="80" cy="92" rx="7" ry="10" transform="rotate(-60 80 92)" fill="#C084FC" />}
      </g>
      {/* body */}
      <path d="M60 8C82 8 99 14 104 20c3 34 0 70-44 102C16 90 13 54 16 20 21 14 38 8 60 8Z" fill={`url(#b${id})`} stroke={PLUM} strokeOpacity=".12" strokeWidth="2" />
      <ellipse cx="40" cy="26" rx="14" ry="7" fill="#fff" opacity=".35" transform="rotate(-15 40 26)" />
      {/* eyes */}
      {closed
        ? <g stroke={PLUM} strokeWidth="4" strokeLinecap="round" fill="none"><path d="M36 58q8-10 16 0" /><path d="M68 58q8-10 16 0" /></g>
        : <g className={still ? '' : 'animate-blink'} style={{ transformOrigin: '60px 56px', transformBox: 'view-box' }}>
            <ellipse cx="44" cy="56" rx="10" ry="12" fill="#fff" /><ellipse cx="76" cy="56" rx="10" ry="12" fill="#fff" />
            <circle cx={44 + look.x} cy={56 + look.y} r="6" fill={PLUM} /><circle cx={76 + look.x} cy={56 + look.y} r="6" fill={PLUM} />
            <circle cx={46.5 + look.x} cy={53 + look.y} r="2" fill="#fff" /><circle cx={78.5 + look.x} cy={53 + look.y} r="2" fill="#fff" />
          </g>}
      {mood === 'oops' && <g stroke={PLUM} strokeWidth="3" strokeLinecap="round"><path d="M35 40l14 4" /><path d="M85 40l-14 4" /></g>}
      {/* cheeks */}
      <ellipse cx="32" cy="73" rx="7" ry="4" fill="#FF8FB8" opacity=".85" /><ellipse cx="88" cy="73" rx="7" ry="4" fill="#FF8FB8" opacity=".85" />
      {/* mouth */}
      {mood === 'cheer' && <><path d="M49 71q11 18 22 0Z" fill={PLUM} /><path d="M54 77q6 5 12 0" fill="#FF8FB8" /></>}
      {(mood === 'happy' || mood === 'wave') && <path d="M52 74q8 8 16 0" stroke={PLUM} strokeWidth="3.5" strokeLinecap="round" fill="none" />}
      {mood === 'think' && <circle cx="63" cy="78" r="3.5" fill={PLUM} />}
      {mood === 'oops' && <path d="M52 81q8-6 16 0" stroke={PLUM} strokeWidth="3.5" strokeLinecap="round" fill="none" />}
      {/* Smart Thinker: glasses */}
      {has.think && <g stroke="#5B21B6" strokeWidth="3" fill="#fff" fillOpacity=".12"><circle cx="44" cy="56" r="13" /><circle cx="76" cy="56" r="13" /><path d="M57 54q3-3 6 0" fill="none" /></g>}
      {/* heart emblem */}
      <path d="M60 106c-7-5-11-8-11-12a5 5 0 0 1 11-2 5 5 0 0 1 11 2c0 4-4 7-11 12Z" fill="#fff" opacity=".92" />
      {/* Reporting Ready: star badge */}
      {has.report && <path d="M86 84l3 6 6.5 1-4.7 4.6 1.1 6.4-5.9-3.1-5.9 3.1 1.1-6.4L76.5 91l6.5-1Z" fill="#FF6B7A" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />}
      {/* Supportive Ally: bow */}
      {has.support && <g transform="translate(30 16) rotate(-20)"><path d="M0 0-12-8v16Z M0 0 12-8v16Z" fill="#F06BB0" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /><circle r="3.5" fill="#FF8FB8" stroke="#fff" strokeWidth="1.5" /></g>}
      {/* Digital Safety Champion: crown */}
      {crown && <path d="M44 12 46-6l8 9 6-13 6 13 8-9 2 18Z" fill="#FFC94D" stroke="#E0A020" strokeWidth="1.5" strokeLinejoin="round" />}
      {mood === 'think' && <g fill="#8B5CF6"><circle cx="104" cy="16" r="3" /><circle cx="112" cy="6" r="4.5" /></g>}
      {mood === 'cheer' && <g fill="#FFC94D"><path d="M8 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" /><path d="M110 92l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" /></g>}
    </svg>
  )
}

/** Pip with a speech bubble. */
export function PipSays({ mood = 'happy', size = 64, children, className = '' }: { mood?: Mood; size?: number; children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-end gap-2 ${className}`}>
      <Mascot mood={mood} size={size} className="shrink-0" />
      <div className="relative mb-3 rounded-2xl rounded-bl-sm border border-white/10 bg-snow px-3.5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_20px_-10px_rgba(124,92,207,.5)]">{children}</div>
    </div>
  )
}
