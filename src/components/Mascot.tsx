import { useId, type ReactNode } from 'react'
import { useProgress } from '../hooks/useProgress'

/**
 * Pip, the Digital Harm Shield mascot: a soft, round bunny-like buddy with floppy ears and a little heart.
 * The ears carry the mood: perked up when cheering, drooping on "oops".
 * Moods: happy (default), wave (says hi), think (waiting for an answer), cheer (got it right / finished), oops (not quite).
 * Pip levels up: each badge earned adds an accessory (cape, glasses, star, bow, then a crown). Pass gear={false} to hide it.
 */
export type Mood = 'happy' | 'wave' | 'think' | 'cheer' | 'oops'
const PLUM = '#3A2A5C'
const BODY_EDGE = '#B49BEA'

export default function Mascot({ mood = 'happy', size = 96, className = '', still = false, gear = true }: { mood?: Mood; size?: number; className?: string; still?: boolean; gear?: boolean }) {
  const id = useId().replace(/:/g, '')
  const { p, allDone } = useProgress()
  const has = gear ? p.done : { boundaries: false, think: false, report: false, support: false }
  const crown = gear && allDone
  // ear tilt (degrees, around the ear's base): perked for cheer, droopy for oops
  const tilt = mood === 'cheer' ? 6 : mood === 'oops' ? 48 : mood === 'think' ? 22 : 14
  const look = mood === 'think' ? { x: 1.5, y: -2.5 } : { x: 0, y: 0 }
  const Ear = ({ side }: { side: 1 | -1 }) => {
    const bx = 60 - side * 18, by = 52, a = -side * tilt
    return <g transform={`rotate(${a} ${bx} ${by})`}>
      <ellipse cx={bx} cy={by - 26} rx="11" ry="27" fill={`url(#b${id})`} stroke={BODY_EDGE} strokeWidth="1.5" />
      <ellipse cx={bx} cy={by - 24} rx="5.5" ry="19" fill="#FFB3D1" opacity=".9" />
    </g>
  }
  return (
    <svg viewBox="0 0 120 130" width={size} height={size * 130 / 120} aria-hidden className={`${still ? '' : 'animate-bob'} overflow-visible ${className}`}>
      <defs>
        <radialGradient id={`b${id}`} cx=".38" cy=".3" r=".85"><stop offset="0" stopColor="#FFF4FB" /><stop offset=".55" stopColor="#F4DDFB" /><stop offset="1" stopColor="#CDB8FF" /></radialGradient>
      </defs>
      <ellipse cx="60" cy="124" rx="30" ry="4" fill={PLUM} opacity=".12" />
      {/* Boundary Builder: hero cape */}
      {has.boundaries && <path d="M30 66Q8 104 16 122h88q8-18-14-56Z" fill="#12B3A4" stroke="#0B8A7E" strokeWidth="2" strokeLinejoin="round" />}
      {/* ears */}
      <Ear side={1} /><Ear side={-1} />
      {/* arms */}
      <g fill="#E9DBFF" stroke={BODY_EDGE} strokeWidth="1.5">
        {mood === 'cheer'
          ? <><ellipse cx="13" cy="62" rx="7" ry="11" transform="rotate(-35 13 62)" /><ellipse cx="107" cy="62" rx="7" ry="11" transform="rotate(35 107 62)" /></>
          : <ellipse cx="19" cy="92" rx="7" ry="10" transform="rotate(25 19 92)" />}
        {mood === 'wave' && <g className={still ? '' : 'animate-wave'} style={{ transformOrigin: '100px 82px', transformBox: 'view-box' }}><ellipse cx="110" cy="64" rx="7" ry="11" transform="rotate(30 110 64)" /></g>}
        {(mood === 'happy' || mood === 'oops') && <ellipse cx="101" cy="92" rx="7" ry="10" transform="rotate(-25 101 92)" />}
        {mood === 'think' && <ellipse cx="82" cy="96" rx="6.5" ry="9" transform="rotate(-55 82 96)" />}
      </g>
      {/* body: a soft mochi */}
      <path d="M60 42c27 0 46 18 46 44 0 22-18 36-46 36S14 108 14 86c0-26 19-44 46-44Z" fill={`url(#b${id})`} stroke={BODY_EDGE} strokeWidth="2" />
      <ellipse cx="44" cy="56" rx="11" ry="5" fill="#fff" opacity=".7" transform="rotate(-20 44 56)" />
      {/* feet */}
      <g fill="#E9DBFF" stroke={BODY_EDGE} strokeWidth="1.5"><ellipse cx="45" cy="120" rx="9" ry="5" /><ellipse cx="75" cy="120" rx="9" ry="5" /></g>
      {/* eyes */}
      {mood === 'cheer'
        ? <g stroke={PLUM} strokeWidth="3.5" strokeLinecap="round" fill="none"><path d="M39 78q6-8 12 0" /><path d="M69 78q6-8 12 0" /></g>
        : <g className={still ? '' : 'animate-blink'} style={{ transformOrigin: '60px 78px', transformBox: 'view-box' }}>
            <ellipse cx={45 + look.x} cy={78 + look.y} rx="6.5" ry={mood === 'oops' ? 6.5 : 8} fill={PLUM} />
            <ellipse cx={75 + look.x} cy={78 + look.y} rx="6.5" ry={mood === 'oops' ? 6.5 : 8} fill={PLUM} />
            <circle cx={47.5 + look.x} cy={74.5 + look.y} r="2.6" fill="#fff" /><circle cx={77.5 + look.x} cy={74.5 + look.y} r="2.6" fill="#fff" />
            <circle cx={43.5 + look.x} cy={81 + look.y} r="1.2" fill="#fff" /><circle cx={73.5 + look.x} cy={81 + look.y} r="1.2" fill="#fff" />
          </g>}
      {mood === 'oops' && <g stroke={PLUM} strokeWidth="2.5" strokeLinecap="round"><path d="M38 68l10-4" /><path d="M82 68l-10-4" /></g>}
      {/* cheeks */}
      <ellipse cx="33" cy="90" rx="7" ry="4" fill="#FF9EC4" opacity=".8" /><ellipse cx="87" cy="90" rx="7" ry="4" fill="#FF9EC4" opacity=".8" />
      {/* mouth */}
      {(mood === 'happy' || mood === 'wave') && <path d="M54 88q3 4 6 0q3 4 6 0" stroke={PLUM} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      {mood === 'cheer' && <><path d="M52 86q8 13 16 0Z" fill={PLUM} /><path d="M56 91q4 3 8 0" fill="#FF8FB8" /></>}
      {mood === 'think' && <ellipse cx="62" cy="90" rx="2.6" ry="3" fill={PLUM} />}
      {mood === 'oops' && <path d="M54 92q3-3 6 0t6 0" stroke={PLUM} strokeWidth="2.5" strokeLinecap="round" fill="none" />}
      {/* little heart on the tummy */}
      <path d="M60 110c-4.5-3.2-7-5.2-7-7.8a3.3 3.3 0 0 1 7-1.4 3.3 3.3 0 0 1 7 1.4c0 2.6-2.5 4.6-7 7.8Z" fill="#FF7FB0" />
      {/* Smart Thinker: glasses */}
      {has.think && <g stroke="#6D28D9" strokeWidth="2.5" fill="#fff" fillOpacity=".15"><circle cx="45" cy="78" r="11" /><circle cx="75" cy="78" r="11" /><path d="M56 76q4-3 8 0" fill="none" /></g>}
      {/* Reporting Ready: star badge */}
      {has.report && <path d="M86 98l2.6 5.2 5.7.8-4.1 4 1 5.7-5.2-2.7-5.2 2.7 1-5.7-4.1-4 5.7-.8Z" fill="#FF6B7A" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />}
      {/* Supportive Ally: bow on the ear */}
      {has.support && <g transform={`rotate(${tilt} 78 52) translate(78 32) rotate(15)`}><path d="M0 0-11-7v14Z M0 0 11-7v14Z" fill="#F06BB0" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /><circle r="3.2" fill="#FF8FB8" stroke="#fff" strokeWidth="1.5" /></g>}
      {/* Digital Safety Champion: crown */}
      {crown && <path d="M47 50 49 36l6 6 5-10 5 10 6-6 2 14Z" fill="#FFC94D" stroke="#E0A020" strokeWidth="1.5" strokeLinejoin="round" />}
      {mood === 'think' && <g fill="#C4B5FD"><circle cx="104" cy="44" r="3" /><circle cx="112" cy="33" r="4.5" /></g>}
      {mood === 'cheer' && <g fill="#FFC94D"><path d="M10 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" /><path d="M110 100l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" /></g>}
      {mood === 'oops' && <path d="M92 64q3 5 0 7q-3-2 0-7Z" fill="#7DD3FC" />}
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
