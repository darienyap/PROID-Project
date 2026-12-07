import { useState } from 'react'
export type Obj = 'phone' | 'laptop' | 'drawer' | 'mirror' | 'board' | 'diary' | 'door'
export const OBJ_LABEL: Record<Obj, string> = { phone:'Smartphone', laptop:'Laptop', drawer:'Desk drawer', mirror:'Mirror', board:'Noticeboard', diary:'Locked digital diary', door:'Door' }
interface Props { onOpen: (o: Obj) => void; solved: Set<Obj>; clearedMirror: boolean; doorOpen: boolean; only?: Obj[] }
/** Hotspot boxes in viewBox units. `above` puts the hover label over the object instead of under it
 *  (the noticeboard's label would otherwise sit on top of the diary shelf). */
const POS: Record<Obj, { x: number; y: number; w: number; h: number; above?: boolean }> = {
  door: { x: 3, y: 22, w: 27, h: 58 }, mirror: { x: 35, y: 24, w: 18, h: 32 }, board: { x: 108, y: 12, w: 42, h: 32, above: true },
  diary: { x: 111, y: 44, w: 14, h: 8 }, drawer: { x: 112, y: 72, w: 30, h: 10 }, laptop: { x: 84, y: 58, w: 26, h: 12 }, phone: { x: 69, y: 59, w: 9, h: 9 },
}
export default function Scene({ onOpen, solved, clearedMirror, doorOpen, only }: Props) {
  const [hover, setHover] = useState<Obj | null>(null)
  const hot = (o: Obj) => { if (only && !only.includes(o)) return null; const { x, y, w, h } = POS[o]; return (
    <g key={o} role="button" tabIndex={0} aria-label={`${OBJ_LABEL[o]}${solved.has(o) ? ', done' : ''}`} className="group cursor-pointer outline-none"
      onClick={() => onOpen(o)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(o) } }}
      onMouseEnter={() => setHover(o)} onMouseLeave={() => setHover(h => h === o ? null : h)} onFocus={() => setHover(o)} onBlur={() => setHover(h => h === o ? null : h)}>
      <rect x={x - 1.5} y={y - 1.5} width={w + 3} height={h + 3} rx="2.5" fill="none" className="stroke-white/0 transition group-hover:stroke-white/80 group-focus-visible:stroke-white" strokeWidth="0.9" strokeDasharray="2 1.5" />
      <rect x={x - 1.5} y={y - 1.5} width={w + 3} height={h + 3} rx="2.5" fill="#fff" className="opacity-0 transition group-hover:opacity-10" />
      {solved.has(o) && <g><circle cx={x + w - 1} cy={y + 1} r="2.6" fill="#12B3A4" /><path d={`M${x + w - 2.2} ${y + 1} l1 1 l1.6 -1.9`} stroke="#0B1626" strokeWidth=".6" fill="none" strokeLinecap="round" /></g>}
    </g>) }
  // hover label: drawn last so no object can cover it, on a dark pill for contrast
  const label = (() => {
    if (!hover) return null
    const { x, y, w, h, above } = POS[hover]; const text = OBJ_LABEL[hover]
    const pw = text.length * 1.55 + 4, ph = 4.6, cx = x + w / 2
    const top = above ? y - 2.5 - ph : y + h + 2
    const left = Math.min(Math.max(cx - pw / 2, 1), 160 - pw - 1)
    return <g className="pointer-events-none"><rect x={left} y={top} width={pw} height={ph} rx="2.3" fill="#0B1626" opacity=".9" stroke="#fff" strokeOpacity=".35" strokeWidth=".3" />
      <text x={left + pw / 2} y={top + ph / 2 + .95} textAnchor="middle" fontSize="2.6" fill="#fff" fontWeight="700">{text}</text></g>
  })()
  return (
    <svg viewBox="0 0 160 100" role="group" aria-label="The Unsent Room: a fictional bedroom study. Select an object." className="w-full rounded-2xl border border-pink/30 bg-ink shadow-[0_0_60px_rgba(214,119,168,.18)]">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1838" /><stop offset="1" stopColor="#2a2150" /></linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#241a3d" /><stop offset="1" stopColor="#120d24" /></linearGradient>
        <radialGradient id="moon" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#dbe4ff" stopOpacity=".9" /><stop offset="1" stopColor="#dbe4ff" stopOpacity="0" /></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c7d2fe" stopOpacity=".28" /><stop offset="1" stopColor="#c7d2fe" stopOpacity="0" /></linearGradient>
        <linearGradient id="doorlight" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fde68a" stopOpacity=".9" /><stop offset="1" stopColor="#fde68a" stopOpacity=".2" /></linearGradient>
      </defs>
      <rect width="160" height="80" fill="url(#wall)" /><rect y="78" width="160" height="22" fill="url(#floor)" />
      <ellipse cx="80" cy="92" rx="52" ry="6" fill="#F06BB0" opacity=".15" />
      {/* window */}
      <rect x="62" y="8" width="36" height="30" rx="2" fill="#0d1230" stroke="#3b3668" strokeWidth="1" /><line x1="80" y1="8" x2="80" y2="38" stroke="#3b3668" strokeWidth=".8" /><line x1="62" y1="23" x2="98" y2="23" stroke="#3b3668" strokeWidth=".8" />
      <circle cx="88" cy="17" r="6" fill="url(#moon)" className="animate-glow" /><circle cx="88" cy="17" r="2.4" fill="#e9eeff" />
      {[[68,14],[72,30],[92,30],[70,20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r=".5" fill="#fff" className="animate-glow" style={{ animationDelay: `${i * .6}s` }} />)}
      <polygon points="62,38 98,38 120,80 50,80" fill="url(#beam)" className="animate-glow" />
      {/* string lights */}
      <path d="M0 6 Q20 12 40 6 T80 6 T120 6 T160 6" fill="none" stroke="#3b3668" strokeWidth=".4" />
      {[8,24,40,56,72,88,104,120,136,152].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 9.2 : 7.2} r="1" fill={['#FF6B7A','#F06BB0','#8B5CF6','#12B3A4'][i % 4]} className="animate-glow" style={{ animationDelay: `${i * .35}s` }} />)}
      {/* door */}
      <rect x="3" y="22" width="27" height="58" rx="1.5" fill={doorOpen ? 'url(#doorlight)' : '#3a2d58'} stroke="#5b4a85" strokeWidth=".8" />
      {!doorOpen && <><rect x="6" y="26" width="9" height="22" rx="1" fill="#33274f" /><rect x="18" y="26" width="9" height="22" rx="1" fill="#33274f" /><circle cx="26" cy="52" r="1.4" fill="#e2b866" /></>}
      {hot('door')}
      {/* mirror */}
      <ellipse cx="44" cy="40" rx="9" ry="16" fill="#2b2b55" stroke="#8b7bc9" strokeWidth="1.2" />
      <ellipse cx="44" cy="40" rx="7.4" ry="14.4" fill={clearedMirror ? '#9fb5e8' : '#4a4474'} opacity={clearedMirror ? .8 : .95} className="transition-all duration-1000" />
      {!clearedMirror && <path d="M38 34 q6 6 8 -2 M40 46 q5 -3 8 3" stroke="#8b7bc9" strokeWidth=".5" fill="none" opacity=".6" />}
      {hot('mirror')}
      {/* noticeboard */}
      <rect x="108" y="12" width="42" height="32" rx="1.5" fill="#6b4b3a" stroke="#8d6a54" strokeWidth="1" />
      {[[112,16,'#fde68a'],[124,18,'#a5f3fc'],[136,15,'#fbcfe8'],[114,29,'#bbf7d0'],[128,30,'#ddd6fe'],[140,29,'#fed7aa']].map(([x, y, c], i) => <g key={i}><rect x={x as number} y={y as number} width="9" height="9" fill={c as string} transform={`rotate(${(i % 3) * 3 - 3} ${(x as number) + 4} ${(y as number) + 4})`} /><line x1={(x as number) + 2} y1={(y as number) + 3} x2={(x as number) + 7} y2={(y as number) + 3} stroke="#555" strokeWidth=".4" /><line x1={(x as number) + 2} y1={(y as number) + 5} x2={(x as number) + 6} y2={(y as number) + 5} stroke="#555" strokeWidth=".4" /></g>)}
      {hot('board')}
      {/* diary shelf */}
      <rect x="108" y="52" width="42" height="1.8" fill="#6b4b3a" /><rect x="112" y="45.5" width="12" height="6.5" rx=".8" fill="#4c3b8a" stroke="#8b72d9" strokeWidth=".5" /><circle cx="118" cy="48.8" r="1.2" fill="#e2b866" /><rect x="127" y="46.5" width="3" height="5.5" fill="#d677a8" /><rect x="131" y="47.5" width="3" height="4.5" fill="#12B3A4" />
      {hot('diary')}
      {/* lamp (decorative, never intercepts clicks) */}
      <g className="pointer-events-none"><path d="M57 68 v-9 l4 -3" stroke="#e2b866" strokeWidth=".8" fill="none" /><ellipse cx="61.5" cy="55" rx="3.6" ry="1.6" fill="#f7d98b" opacity=".9" /><ellipse cx="62" cy="67" rx="11" ry="2.6" fill="#f7d98b" opacity=".08" className="animate-glow" /></g>
      {/* desk */}
      <rect x="54" y="68" width="98" height="3.5" rx=".8" fill="#6b4b3a" /><rect x="58" y="71.5" width="3" height="20" fill="#4a3426" /><rect x="145" y="71.5" width="3" height="20" fill="#4a3426" />
      <rect x="112" y="72" width="30" height="10" rx="1" fill="#5a4030" stroke="#8d6a54" strokeWidth=".5" /><rect x="124" y="76" width="6" height="1.4" rx=".7" fill="#e2b866" />
      {hot('drawer')}
      <rect x="86" y="58" width="22" height="10" rx="1" fill="#1d2440" stroke="#8b72d9" strokeWidth=".7" /><rect x="88" y="59.5" width="18" height="7" fill="#12B3A4" opacity=".28" className="animate-glow" /><rect x="84" y="68" width="26" height="1.2" fill="#2a3358" />
      {hot('laptop')}
      <rect x="70" y="60" width="7" height="8" rx="1" fill="#0f1b2e" stroke="#F06BB0" strokeWidth=".7" /><rect x="71" y="61.2" width="5" height="5" fill="#F06BB0" opacity=".55" className="animate-glow" />
      {hot('phone')}
      {label}
    </svg>
  )
}
