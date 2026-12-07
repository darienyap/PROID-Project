import { useId, type ReactNode } from 'react'

/**
 * Hand-drawn SVG props for the walkable rooms (no emoji): shaded with gradients and small highlights so they read as objects.
 * Each fills its box; floor props get a soft shadow from Furniture.tsx, wall props get a drop shadow.
 */
function useG() { const id = useId().replace(/:/g, ''); return (n: string) => `${n}${id}` }
const Svg = ({ vb, children }: { vb: string; children: ReactNode }) =>
  <svg viewBox={vb} width="100%" height="100%" preserveAspectRatio="xMidYMax meet" className="relative overflow-visible">{children}</svg>

function Phone() { const g = useG(); return <Svg vb="0 0 40 60">
  <defs><linearGradient id={g('s')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7DD3FC" /><stop offset="1" stopColor="#A78BFA" /></linearGradient></defs>
  <rect x="4" y="2" width="32" height="56" rx="7" fill="#262433" /><rect x="6" y="4" width="28" height="52" rx="5.5" fill={`url(#${g('s')})`} />
  <rect x="16" y="5.5" width="8" height="2.4" rx="1.2" fill="#262433" />
  {[12, 21, 30].map((y, i) => <g key={y}><rect x="9" y={y} width="22" height="7" rx="2.5" fill="#fff" opacity=".92" /><circle cx="12.5" cy={y + 3.5} r="2" fill={['#F06BB0', '#12B3A4', '#FFC94D'][i]} /><rect x="16" y={y + 2} width={11 - i * 2} height="1.4" rx=".7" fill="#9A93B5" /><rect x="16" y={y + 4} width="8" height="1.2" rx=".6" fill="#C9C3DE" /></g>)}
  <path d="M8 6 L20 6 L8 30Z" fill="#fff" opacity=".18" />
</Svg> }

function Tablet() { const g = useG(); return <Svg vb="0 0 64 44">
  <defs><linearGradient id={g('s')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBCFE8" /><stop offset="1" stopColor="#C4B5FD" /></linearGradient></defs>
  <rect x="2" y="2" width="60" height="40" rx="6" fill="#2D2A3E" /><rect x="5" y="5" width="54" height="34" rx="3.5" fill={`url(#${g('s')})`} />
  <rect x="9" y="9" width="30" height="7" rx="3.5" fill="#fff" /><rect x="25" y="19" width="30" height="7" rx="3.5" fill="#F06BB0" /><rect x="9" y="29" width="22" height="6" rx="3" fill="#fff" />
  <path d="M6 6 L26 6 L6 26Z" fill="#fff" opacity=".2" />
</Svg> }

function Laptop() { const g = useG(); return <Svg vb="0 0 80 62">
  <defs><linearGradient id={g('b')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E7EAF2" /><stop offset="1" stopColor="#B9BFCE" /></linearGradient>
    <linearGradient id={g('s')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E0F2FE" /><stop offset="1" stopColor="#C7D2FE" /></linearGradient></defs>
  <rect x="10" y="2" width="60" height="38" rx="3" fill="#33313F" /><rect x="13" y="5" width="54" height="32" rx="1.5" fill={`url(#${g('s')})`} />
  <rect x="16" y="8" width="20" height="12" rx="1.5" fill="#F9A8D4" /><rect x="39" y="8" width="24" height="2" rx="1" fill="#8B93B8" /><rect x="39" y="12" width="18" height="2" rx="1" fill="#A7AECB" /><rect x="16" y="23" width="47" height="2" rx="1" fill="#A7AECB" /><rect x="16" y="27" width="38" height="2" rx="1" fill="#A7AECB" /><rect x="16" y="31" width="12" height="3" rx="1.5" fill="#FF6B7A" />
  <path d="M6 40 H74 L80 58 Q80 60 77 60 H3 Q0 60 0 58Z" fill={`url(#${g('b')})`} />
  <g fill="#9AA1B5" opacity=".7">{[0, 1, 2].map(r => [...Array(11)].map((_, c) => <rect key={`${r}${c}`} x={11 + c * 5.4 + r * .6} y={43 + r * 3.6} width="4.4" height="2.6" rx=".6" />))}</g>
  <rect x="32" y="54" width="16" height="4" rx="1.2" fill="#A9B0C2" />
</Svg> }

function Candle() { const g = useG(); return <Svg vb="0 0 30 40">
  <defs><radialGradient id={g('f')}><stop offset="0" stopColor="#FFF3B0" stopOpacity=".9" /><stop offset="1" stopColor="#FFC94D" stopOpacity="0" /></radialGradient></defs>
  <circle cx="15" cy="10" r="11" fill={`url(#${g('f')})`} className="animate-glow" />
  <rect x="6" y="16" width="18" height="22" rx="3" fill="#FCE7F3" /><rect x="6" y="16" width="18" height="5" rx="2.5" fill="#FBCFE8" /><rect x="8" y="22" width="3" height="13" rx="1.5" fill="#fff" opacity=".6" />
  <path d="M15 5 C18 9 17 13 15 14 C13 13 12 9 15 5Z" fill="#FFB020" /><path d="M15 8 C16.5 10.5 16 12.5 15 13 C14 12.5 13.5 10.5 15 8Z" fill="#FFF3B0" />
</Svg> }

function Mug() { return <Svg vb="0 0 40 36">
  <path d="M14 8 q-3-4 0-7 M22 8 q-3-4 0-7" stroke="#fff" strokeWidth="1.6" fill="none" opacity=".75" strokeLinecap="round" />
  <path d="M30 17 a6 6 0 0 1 0 11" stroke="#F9A8D4" strokeWidth="3.5" fill="none" />
  <path d="M6 12 H32 V30 Q32 34 28 34 H10 Q6 34 6 30Z" fill="#FBCFE8" /><ellipse cx="19" cy="12" rx="13" ry="3.6" fill="#F9A8D4" /><ellipse cx="19" cy="12.4" rx="11" ry="2.6" fill="#7C4A2D" />
  <rect x="9" y="16" width="3" height="14" rx="1.5" fill="#fff" opacity=".55" />
</Svg> }

/** Potted plants: leafy (default), tall (monstera) or small (succulent). */
function Plant({ v = 'leafy' }: { v?: 'leafy' | 'tall' | 'small' }) { const g = useG()
  const leaves = v === 'tall'
    ? [[30, 40, -40, 22], [30, 38, 30, 24], [30, 30, -8, 26], [30, 44, 60, 18], [30, 44, -70, 16]]
    : v === 'small' ? [[30, 58, -50, 9], [30, 58, 50, 9], [30, 56, -15, 10], [30, 56, 18, 10], [30, 58, 85, 8], [30, 58, -85, 8]]
      : [[30, 48, -45, 16], [30, 46, 40, 16], [30, 44, -10, 18], [30, 48, 70, 12], [30, 48, -75, 12], [30, 45, 15, 15]]
  return <Svg vb="0 0 60 80">
    <defs><linearGradient id={g('p')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#C2683F" /><stop offset=".5" stopColor="#E0895B" /><stop offset="1" stopColor="#B65E37" /></linearGradient>
      <linearGradient id={g('l')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7BD389" /><stop offset="1" stopColor="#2E9E58" /></linearGradient></defs>
    {leaves.map(([x, y, a, l], i) => <g key={i} transform={`rotate(${a} ${x} ${y})`}><ellipse cx={x} cy={y - l} rx={v === 'small' ? 4.5 : l * .42} ry={l} fill={`url(#${g('l')})`} /><path d={`M${x} ${y} V${y - l * 1.7}`} stroke="#1F7A44" strokeWidth=".8" opacity=".6" /></g>)}
    <path d="M15 56 H45 L41 78 H19Z" fill={`url(#${g('p')})`} /><rect x="13" y="53" width="34" height="6" rx="2" fill="#D9764A" /><rect x="18" y="60" width="3" height="15" rx="1.5" fill="#fff" opacity=".2" />
  </Svg> }

function Painting({ v = 0 }: { v?: number }) { const g = useG(); return <Svg vb="0 0 60 46">
  <defs><linearGradient id={g('sky')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={['#BAE6FD', '#FBCFE8', '#FDE68A'][v % 3]} /><stop offset="1" stopColor={['#E0F2FE', '#FCE7F3', '#FEF3C7'][v % 3]} /></linearGradient></defs>
  <rect x="1" y="1" width="58" height="44" rx="2" fill="#C99A55" /><rect x="4" y="4" width="52" height="38" fill="#F7E7C6" /><rect x="7" y="7" width="46" height="32" fill={`url(#${g('sky')})`} />
  <circle cx={v % 2 ? 18 : 42} cy="15" r="5" fill="#FFC94D" />
  <path d="M7 32 Q20 20 33 30 T53 26 V39 H7Z" fill="#6CC788" /><path d="M7 36 Q26 28 53 35 V39 H7Z" fill="#3FA867" />
  <path d="M4 4 L20 4 L4 20Z" fill="#fff" opacity=".2" />
</Svg> }

function Poster() { return <Svg vb="0 0 40 54">
  <rect x="2" y="2" width="36" height="50" rx="1" fill="#2E1F4F" /><circle cx="20" cy="22" r="11" fill="#F06BB0" /><circle cx="20" cy="22" r="6" fill="#FFC94D" />
  <rect x="8" y="38" width="24" height="3" rx="1.5" fill="#fff" /><rect x="11" y="44" width="18" height="2" rx="1" fill="#C4B5FD" />
  <rect x="0" y="0" width="8" height="4" fill="#FEF3C7" opacity=".85" transform="rotate(-20 4 2)" /><rect x="32" y="0" width="8" height="4" fill="#FEF3C7" opacity=".85" transform="rotate(20 36 2)" />
</Svg> }

function Teddy() { return <Svg vb="0 0 50 50">
  <circle cx="14" cy="10" r="6" fill="#B9773E" /><circle cx="36" cy="10" r="6" fill="#B9773E" /><circle cx="14" cy="10" r="3" fill="#E7B98A" /><circle cx="36" cy="10" r="3" fill="#E7B98A" />
  <ellipse cx="25" cy="36" rx="14" ry="12" fill="#C7864B" /><ellipse cx="25" cy="38" rx="8" ry="7" fill="#E7B98A" />
  <ellipse cx="9" cy="34" rx="5" ry="7" fill="#B9773E" transform="rotate(25 9 34)" /><ellipse cx="41" cy="34" rx="5" ry="7" fill="#B9773E" transform="rotate(-25 41 34)" />
  <circle cx="25" cy="18" r="12" fill="#C7864B" /><ellipse cx="25" cy="22" rx="5.5" ry="4" fill="#E7B98A" /><ellipse cx="25" cy="20.5" rx="2" ry="1.4" fill="#3B2416" />
  <circle cx="20" cy="16" r="1.6" fill="#3B2416" /><circle cx="30" cy="16" r="1.6" fill="#3B2416" /><path d="M21 28 l4 3 4-3" fill="#F06BB0" />
</Svg> }

function Calendar() { return <Svg vb="0 0 40 44">
  <rect x="2" y="5" width="36" height="37" rx="3" fill="#fff" /><rect x="2" y="5" width="36" height="10" rx="3" fill="#FF6B7A" /><rect x="2" y="12" width="36" height="3" fill="#FF6B7A" />
  {[10, 20, 30].map(x => <rect key={x} x={x - 1.2} y="1" width="2.4" height="8" rx="1.2" fill="#8C8AA3" />)}
  <g fill="#D7D3E6">{[...Array(4)].map((_, r) => [...Array(5)].map((_, c) => <rect key={`${r}${c}`} x={6 + c * 6.2} y={19 + r * 5.4} width="4.4" height="3.6" rx=".8" />))}</g>
  <circle cx="20.2" cy="25.8" r="3" fill="none" stroke="#F06BB0" strokeWidth="1.2" />
</Svg> }

function Clock() { return <Svg vb="0 0 40 40">
  <circle cx="20" cy="20" r="18" fill="#7A4C2F" /><circle cx="20" cy="20" r="15" fill="#FFFDF7" />
  {[...Array(12)].map((_, i) => <rect key={i} x="19.4" y="6.5" width="1.2" height={i % 3 ? 2 : 3.4} fill="#5B4A6E" transform={`rotate(${i * 30} 20 20)`} />)}
  <rect x="19.2" y="11" width="1.6" height="10" rx=".8" fill="#2E1F4F" transform="rotate(-50 20 20)" /><rect x="19.4" y="8" width="1.2" height="13" rx=".6" fill="#2E1F4F" transform="rotate(70 20 20)" /><circle cx="20" cy="20" r="1.6" fill="#F06BB0" />
</Svg> }

function WallShelf() { return <Svg vb="0 0 70 34">
  {[['#F06BB0', 22], ['#8B5CF6', 26], ['#12B3A4', 20], ['#FFC94D', 24], ['#5B9BF0', 22]].map(([c, h], i) => <rect key={i} x={6 + i * 6.5} y={28 - (h as number)} width="5.6" height={h as number} rx="1" fill={c as string} />)}
  <rect x="38" y="10" width="6" height="18" rx="1" fill="#FF6B7A" transform="rotate(14 41 28)" />
  <path d="M52 28 h12 l-1.5 -9 h-9Z" fill="#E0895B" /><ellipse cx="58" cy="15" rx="7" ry="5" fill="#5CC07A" /><ellipse cx="54" cy="13" rx="3" ry="5" fill="#2E9E58" transform="rotate(-30 54 13)" />
  <rect x="1" y="28" width="68" height="4" rx="1" fill="#B98557" /><rect x="1" y="31" width="68" height="2" fill="#8C5E3A" />
</Svg> }

function Coats() { return <Svg vb="0 0 60 56">
  <rect x="2" y="3" width="56" height="4" rx="2" fill="#8C5E3A" />{[14, 44].map(x => <circle key={x} cx={x} cy="8" r="2" fill="#C99A55" />)}
  <path d="M14 9 L4 16 L6 50 H22 L24 16Z" fill="#F4A261" /><path d="M14 9 L10 50 M14 9 L18 50" stroke="#D9853F" strokeWidth="1.2" /><circle cx="14" cy="26" r="1.3" fill="#7A4C2F" /><circle cx="14" cy="34" r="1.3" fill="#7A4C2F" />
  <path d="M44 9 L35 15 L37 46 H51 L53 15Z" fill="#8B5CF6" /><path d="M40 12 Q44 20 48 12 L47 28 Q44 30 41 28Z" fill="#F9A8D4" />
</Svg> }

function Sconce() { const g = useG(); return <Svg vb="0 0 30 40">
  <defs><radialGradient id={g('l')}><stop offset="0" stopColor="#FFF4C2" stopOpacity=".95" /><stop offset="1" stopColor="#FFE08A" stopOpacity="0" /></radialGradient></defs>
  <circle cx="15" cy="20" r="15" fill={`url(#${g('l')})`} className="animate-glow" />
  <rect x="12" y="28" width="6" height="10" rx="2" fill="#C99A55" /><path d="M6 12 H24 L20 28 H10Z" fill="#FFF1D6" /><path d="M6 12 H24 L23 15 H7Z" fill="#F3D9A8" />
</Svg> }

function StringLights() { return <Svg vb="0 0 120 16">
  <path d="M0 3 Q15 12 30 4 T60 4 T90 4 T120 3" stroke="#6B5B7B" strokeWidth=".8" fill="none" />
  {[8, 20, 34, 46, 60, 72, 86, 98, 112].map((x, i) => { const y = 4 + Math.abs(Math.sin(x / 9.5)) * 5
    return <g key={x} className="animate-glow" style={{ animationDelay: `${i * .3}s` }}><circle cx={x} cy={y + 3} r="4" fill={['#FFD6E8', '#FFF3B0', '#D9F5EC'][i % 3]} opacity=".7" /><ellipse cx={x} cy={y + 3} rx="1.8" ry="2.4" fill={['#F06BB0', '#FFC94D', '#12B3A4'][i % 3]} /></g> })}
</Svg> }

function Shoes() { return <Svg vb="0 0 40 30">
  {[[12, -8, '#F9A8D4'], [28, 8, '#C4B5FD']].map(([x, a, c], i) => <g key={i} transform={`rotate(${a} ${x} 15)`}>
    <ellipse cx={x as number} cy="15" rx="6.5" ry="13" fill="#fff" /><ellipse cx={x as number} cy="13" rx="5" ry="9" fill={c as string} />
    {[8, 11, 14].map(y => <path key={y} d={`M${(x as number) - 3} ${y} h6`} stroke="#fff" strokeWidth="1" />)}</g>)}
</Svg> }

function Slippers() { return <Svg vb="0 0 40 30">
  {[[13, -10], [27, 10]].map(([x, a], i) => <g key={i} transform={`rotate(${a} ${x} 15)`}><ellipse cx={x} cy="15" rx="6.5" ry="12.5" fill="#FBCFE8" /><path d={`M${x - 6} 10 a6.5 6 0 0 1 13 0 v4 h-13Z`} fill="#F9A8D4" /><circle cx={x} cy="8" r="2.5" fill="#fff" /></g>)}
</Svg> }

function Umbrella() { return <Svg vb="0 0 30 50">
  <path d="M15 2 L9 34 H21Z" fill="#8B5CF6" /><path d="M15 2 L12 34 M15 2 L18 34" stroke="#6D28D9" strokeWidth=".8" />
  <path d="M15 34 V44 a3 3 0 0 1 -6 0" stroke="#5B4A6E" strokeWidth="2" fill="none" strokeLinecap="round" />
  <rect x="7" y="30" width="16" height="18" rx="2" fill="#9CA3AF" opacity=".55" />
</Svg> }

function KeyBowl() { return <Svg vb="0 0 40 24">
  <ellipse cx="20" cy="12" rx="17" ry="9" fill="#5EEAD4" /><ellipse cx="20" cy="10.5" rx="14" ry="6.5" fill="#99F6E4" />
  <circle cx="16" cy="10" r="3" fill="none" stroke="#E0A020" strokeWidth="1.6" /><rect x="18.5" y="9.2" width="9" height="2" rx="1" fill="#FFC94D" /><rect x="24" y="11" width="1.6" height="2.4" fill="#FFC94D" />
</Svg> }

function Lamp() { const g = useG(); return <Svg vb="0 0 40 46">
  <defs><radialGradient id={g('l')}><stop offset="0" stopColor="#FFF4C2" stopOpacity=".9" /><stop offset="1" stopColor="#FFE08A" stopOpacity="0" /></radialGradient></defs>
  <circle cx="20" cy="16" r="19" fill={`url(#${g('l')})`} className="animate-glow" />
  <rect x="18.5" y="22" width="3" height="18" fill="#C99A55" /><ellipse cx="20" cy="42" rx="8" ry="3" fill="#B98557" />
  <path d="M8 22 H32 L27 6 H13Z" fill="#FFE4EF" /><path d="M8 22 H32 L31 19 H9Z" fill="#F9A8D4" />
</Svg> }

function Globe() { return <Svg vb="0 0 36 44">
  <path d="M6 20 a12 12 0 0 0 24 0" stroke="#C99A55" strokeWidth="1.6" fill="none" />
  <circle cx="18" cy="18" r="11" fill="#60A5FA" /><path d="M10 14 q4-5 8-2 q2 4 -2 6 q-4 1 -6 -4Z M20 21 q5-2 7 2 q-1 5-5 4 q-3-2-2-6Z" fill="#4ADE80" /><circle cx="14" cy="13" r="3" fill="#fff" opacity=".35" />
  <rect x="16.5" y="31" width="3" height="7" fill="#C99A55" /><ellipse cx="18" cy="39" rx="8" ry="3" fill="#A8744A" />
</Svg> }

function Basket() { return <Svg vb="0 0 44 40">
  <path d="M4 12 h36 l-4 26 h-28Z" fill="#D9A774" /><g stroke="#B98352" strokeWidth="1.2">{[16, 22, 28, 34].map(y => <path key={y} d={`M5 ${y} h34`} />)}</g>
  <path d="M8 13 q6-10 14-4 q8-8 14 4Z" fill="#F9A8D4" /><path d="M14 12 q6-5 10 0" fill="#BAE6FD" /><rect x="2" y="9" width="40" height="5" rx="2" fill="#C99A55" />
</Svg> }

function Vase() { return <Svg vb="0 0 36 50">
  {[[12, 10, '#F06BB0'], [20, 6, '#FFC94D'], [26, 12, '#C4B5FD'], [17, 14, '#FF6B7A']].map(([x, y, c], i) => <g key={i}><path d={`M18 32 Q${x} ${(y as number) + 12} ${x} ${y}`} stroke="#2E9E58" strokeWidth="1.2" fill="none" />
    {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx={x as number} cy={(y as number) - 2.6} rx="1.8" ry="2.8" fill={c as string} transform={`rotate(${a} ${x} ${y})`} />)}<circle cx={x as number} cy={y as number} r="1.4" fill="#FFF3B0" /></g>)}
  <path d="M11 30 h14 q3 8 -1 18 h-12 q-4 -10 -1 -18Z" fill="#A5F3FC" opacity=".85" /><rect x="13" y="33" width="2.4" height="12" rx="1.2" fill="#fff" opacity=".6" />
</Svg> }

function Chair() { return <Svg vb="0 0 40 40">
  <rect x="6" y="2" width="28" height="9" rx="4" fill="#8B5CF6" /><rect x="5" y="12" width="30" height="24" rx="6" fill="#A78BFA" /><rect x="9" y="15" width="22" height="17" rx="4" fill="#C4B5FD" />
</Svg> }

export const PROPS = {
  phone: Phone, tablet: Tablet, laptop: Laptop, candle: Candle, mug: Mug, painting: Painting, poster: Poster, teddy: Teddy,
  calendar: Calendar, clock: Clock, wallshelf: WallShelf, coats: Coats, sconce: Sconce, lights: StringLights, shoes: Shoes, slippers: Slippers,
  umbrella: Umbrella, keybowl: KeyBowl, lamp: Lamp, globe: Globe, basket: Basket, vase: Vase, chair: Chair,
  plant: () => <Plant />, tallplant: () => <Plant v="tall" />, succulent: () => <Plant v="small" />,
  painting2: () => <Painting v={1} />, painting3: () => <Painting v={2} />,
} as const
export type PropName = keyof typeof PROPS
/** Props hung on the back wall (drop shadow, no floor shadow). */
export const WALL_PROPS = new Set<PropName>(['painting', 'painting2', 'painting3', 'poster', 'calendar', 'clock', 'wallshelf', 'coats', 'sconce', 'lights'])
