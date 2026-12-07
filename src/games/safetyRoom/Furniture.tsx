import type { ReactNode } from 'react'
import { PROPS, WALL_PROPS, type PropName } from './Props'

/**
 * Drawn furniture for the walkable rooms, in a 3/4 top-down view: each piece has a lit top surface,
 * a darker front face and a soft floor shadow, so it reads as a solid object. Pure CSS, no images.
 * Every piece fills its parent box (the item's footprint), so sizes come from the room map.
 */
export type Kind =
  | 'bed' | 'desk' | 'shelf' | 'cabinet' | 'shoecab' | 'bench' | 'beanbag' | 'box'
  | 'rug' | 'runner' | 'mat' | 'beam'
  | 'window' | 'mirror' | 'board' | 'frontdoor' | 'sidedoor' | 'wallprop'
  | 'prop' | 'gadget' | 'nightstand' | 'console'

const abs = 'absolute'
const Shadow = ({ s = 1 }: { s?: number }) =>
  <div aria-hidden className={`${abs} left-[3%] right-[-5%] rounded-[45%] bg-[#3A2A5C] blur-[3px]`} style={{ bottom: '-9%', height: `${38 * s}%`, opacity: .22 }} />

/** A box seen from above and slightly in front: `front` is the front face's share of the height (%). */
function Box({ top, side, front = 30, r = 7, children, face }: { top: string; side: string; front?: number; r?: number; children?: ReactNode; face?: ReactNode }) {
  return <>
    <Shadow />
    <div className={`${abs} inset-x-0 top-0 overflow-hidden`} style={{ bottom: `${front}%`, background: top, borderRadius: `${r}px ${r}px 2px 2px`, boxShadow: 'inset 0 2px 0 rgba(255,255,255,.5), inset 0 -1px 0 rgba(0,0,0,.12)' }}>{children}</div>
    <div className={`${abs} inset-x-0 bottom-0 overflow-hidden`} style={{ height: `${front}%`, background: side, borderRadius: `2px 2px ${r}px ${r}px`, boxShadow: 'inset 0 1px 0 rgba(0,0,0,.18)' }}>{face}</div>
  </>
}
const WOOD_TOP = 'repeating-linear-gradient(90deg,rgba(0,0,0,.035) 0 2px,transparent 2px 11px),linear-gradient(180deg,#EDCB9F,#DDAE7B)'
const WOOD_SIDE = 'linear-gradient(180deg,#C08A58,#A8744A)'

export function Look({ kind, prop, mirrorClear, locked }: { kind: Kind; prop?: PropName; mirrorClear?: boolean; locked?: boolean }) {
  if (prop && (kind === 'prop' || kind === 'gadget' || kind === 'wallprop')) {
    const P = PROPS[prop]
    if (WALL_PROPS.has(prop) || kind === 'wallprop') return <div className="h-full w-full drop-shadow-[0_3px_2px_rgba(58,42,92,.3)]"><P /></div>
    return <><div aria-hidden className={`${abs} inset-x-[6%] -bottom-[4%] h-[26%] rounded-[50%] bg-[#3A2A5C]/30 blur-[2px]`} /><div className="relative h-full w-full"><P /></div></>
  }
  switch (kind) {
    case 'nightstand': return <Box top={WOOD_TOP} side={WOOD_SIDE} front={55} r={5}
      face={<div className={`${abs} inset-[12%] grid place-items-center rounded-sm bg-[#C9935F] shadow-[inset_0_1px_0_rgba(255,255,255,.35)]`}><span className="h-[16%] w-[30%] rounded-full bg-[#7A4C2F]" /></div>} />
    case 'console': return <Box top={WOOD_TOP} side="transparent" front={55} r={4}
      face={<><div className={`${abs} inset-x-0 top-0 h-[30%] rounded-b-sm`} style={{ background: WOOD_SIDE }} /><div className={`${abs} left-[5%] top-0 h-full w-[6%] bg-[#8C5E3A]`} /><div className={`${abs} right-[5%] top-0 h-full w-[6%] bg-[#8C5E3A]`} /><div className={`${abs} inset-x-[5%] bottom-[18%] h-[8%] bg-[#A8744A]`} /></>} />
    case 'bed': return <Box top="#B07A52" side="linear-gradient(180deg,#8F5C3A,#7A4C2F)" front={12}>
      <div className={`${abs} inset-x-[4%] top-0 h-[14%] rounded-b-md bg-[#8F5C3A]`} />
      <div className={`${abs} inset-x-[6%] bottom-[3%] top-[11%] rounded-md bg-[#FFFDF8] shadow-inner`} />
      <div className={`${abs} left-[14%] right-[14%] top-[15%] h-[20%] rounded-[40%] bg-[#fff] shadow-[0_2px_3px_rgba(0,0,0,.18)] ring-1 ring-black/5`} />
      <div className={`${abs} inset-x-[5%] bottom-[2%] top-[42%] rounded-md shadow-[0_-2px_4px_rgba(0,0,0,.12)]`} style={{ background: 'repeating-linear-gradient(45deg,rgba(255,255,255,.22) 0 5px,transparent 5px 10px),linear-gradient(180deg,#FFA9CE,#F57FB4)' }}>
        <div className="h-[16%] rounded-t-md bg-[#FFD3E6]" /></div>
    </Box>
    case 'desk': return <Box top={WOOD_TOP} side="transparent" front={42} r={5}
      face={<><div className={`${abs} inset-x-0 top-0 h-[42%] rounded-b-sm`} style={{ background: WOOD_SIDE }} />
        <div className={`${abs} left-[4%] top-0 h-full w-[4%] rounded-b-sm bg-[#8C5E3A]`} /><div className={`${abs} right-[4%] top-0 h-full w-[4%] rounded-b-sm bg-[#8C5E3A]`} />
        <div className={`${abs} left-[40%] top-[8%] h-[24%] w-[20%] rounded-sm bg-[#B98352] ring-1 ring-black/10`}><div className="mx-auto mt-[18%] h-[30%] w-[30%] rounded-full bg-[#F5D7A1]" /></div></>} />
    case 'shelf': return <Box top="#B98557" side="linear-gradient(180deg,#9E6C44,#8A5B37)" front={72} r={4}
      face={<div className={`${abs} inset-[7%] flex flex-col justify-between gap-[4%]`}>{[0, 1, 2].map(row =>
        <div key={row} className="flex flex-1 items-end gap-[3%] border-b-2 border-[#6E4527] px-[4%]">{['#F06BB0', '#8B5CF6', '#12B3A4', '#FFC94D', '#FF6B7A'].slice(row, row + 4).map((c, k) =>
          <span key={k} className="w-[18%] rounded-t-sm" style={{ background: c, height: `${70 + ((row + k) % 3) * 12}%` }} />)}</div>)}</div>} />
    case 'cabinet': return <Box top="linear-gradient(180deg,#EEF2FA,#DCE3F0)" side="linear-gradient(180deg,#B9C6DE,#A2B1CF)" front={62} r={5}
      face={<div className={`${abs} inset-[8%] flex flex-col gap-[8%]`}>{[0, 1].map(k => <div key={k} className="grid flex-1 place-items-center rounded-sm bg-[#C7D2E7] shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_1px_0_rgba(0,0,0,.15)]"><span className="h-[18%] w-[34%] rounded-full bg-[#7C8AAB]" /></div>)}</div>} />
    case 'shoecab': return <Box top={WOOD_TOP} side={WOOD_SIDE} front={50} r={5}
      face={<div className={`${abs} inset-[10%] flex gap-[6%]`}>{[0, 1].map(k => <div key={k} className="relative flex-1 rounded-sm bg-[#C9935F] shadow-[inset_0_1px_0_rgba(255,255,255,.35)]"><span className={`${abs} top-[40%] h-[22%] w-[8%] rounded-full bg-[#7A4C2F] ${k ? 'left-[12%]' : 'right-[12%]'}`} /></div>)}</div>}>
</Box>
    case 'bench': return <Box top="repeating-linear-gradient(90deg,#E2B17E 0 17%,#C9955F 17% 19%)" side="transparent" front={40} r={4}
      face={<><div className={`${abs} inset-x-0 top-0 h-[35%] rounded-b-sm`} style={{ background: WOOD_SIDE }} /><div className={`${abs} left-[6%] top-0 h-full w-[4%] bg-[#8C5E3A]`} /><div className={`${abs} right-[6%] top-0 h-full w-[4%] bg-[#8C5E3A]`} /></>} />
    case 'beanbag': return <><Shadow s={1.2} /><div className={`${abs} inset-0 rounded-[48%_48%_42%_42%] shadow-[inset_-6px_-8px_12px_rgba(160,90,20,.35)]`} style={{ background: 'radial-gradient(circle at 35% 30%,#FFF1DC,#FFC982 45%,#E89A43)' }}>
      <div className={`${abs} left-[22%] top-[18%] h-[28%] w-[40%] rounded-[50%] bg-[#fff]/40 blur-[2px]`} /></div></>
    case 'box': return <Box top="linear-gradient(180deg,#EBC28D,#DDAE73)" side="linear-gradient(180deg,#C99459,#B57F45)" front={40} r={3}>
      <div className={`${abs} inset-y-0 left-[44%] w-[12%] bg-[#F4E2B8]/80`} /></Box>
    case 'rug': return <div className={`${abs} inset-0 rounded-[50%] shadow-[inset_0_0_0_4px_rgba(255,255,255,.65),inset_0_0_0_7px_rgba(139,92,246,.25)]`} style={{ background: 'repeating-radial-gradient(circle,rgba(255,255,255,.18) 0 6px,transparent 6px 14px),radial-gradient(circle,#E5D9FF,#CDB9FF)' }} />
    case 'runner': return <div className={`${abs} inset-0 rounded-md shadow-[0_1px_2px_rgba(0,0,0,.12)]`} style={{ background: 'repeating-linear-gradient(90deg,transparent 0 22px,rgba(255,255,255,.3) 22px 26px),linear-gradient(180deg,#FFC6DD,#F9AFCD)', borderLeft: '3px dashed #FFE3EE', borderRight: '3px dashed #FFE3EE' }} />
    case 'mat': return <div className={`${abs} inset-0 grid place-items-center rounded-md bg-[#A9DCC9] shadow-[inset_0_0_0_3px_rgba(255,255,255,.55)]`}><span className="font-display font-bold text-[#4E8F78]" style={{ fontSize: '1.7cqw' }}>WELCOME</span></div>
    case 'beam': return <div aria-hidden className={`${abs} inset-0`} style={{ clipPath: 'polygon(3.5% 0,35.7% 0,100% 100%,25% 100%)', background: 'linear-gradient(180deg,rgba(255,255,235,.55),rgba(255,255,235,0))' }} />
    case 'window': return <div className={`${abs} inset-0 rounded-md border-[3px] border-[#fff] bg-gradient-to-b from-[#9FD6FF] to-[#E6F5FF] shadow-[0_3px_6px_rgba(0,0,0,.15)]`}>
      <div className={`${abs} inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[#fff]`} /><div className={`${abs} inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-[#fff]`} />
      <div className={`${abs} -left-[18%] inset-y-[-6%] w-[22%] rounded-b-lg bg-[#FFB3D1]`} /><div className={`${abs} -right-[18%] inset-y-[-6%] w-[22%] rounded-b-lg bg-[#FFB3D1]`} /></div>
    case 'mirror': return <div className={`${abs} inset-[4%_18%] rounded-[50%] border-[3px] border-[#E7B649] shadow-[0_3px_6px_rgba(0,0,0,.2)] ${mirrorClear ? 'ring-4 ring-[#fff]/80' : ''}`} style={{ background: mirrorClear ? 'linear-gradient(135deg,#FFFFFF,#DDF1FF 40%,#FFFFFF 55%,#CFE8FF)' : 'linear-gradient(135deg,#9AA6C7,#C2CBE2 45%,#8E98B9)' }}>
      <div className={`${abs} left-[22%] top-[14%] h-[45%] w-[14%] rotate-[20deg] rounded-full bg-[#fff]/60`} />{mirrorClear && <svg viewBox="0 0 20 20" className={`${abs} -right-[34%] -top-[8%] h-[34%] animate-glow`}><path d="M10 0l2.2 7.8L20 10l-7.8 2.2L10 20l-2.2-7.8L0 10l7.8-2.2Z" fill="#FFC94D" /></svg>}</div>
    case 'board': return <div className={`${abs} inset-0 rounded-md border-[3px] border-[#A06A3D] shadow-[0_3px_6px_rgba(0,0,0,.2)]`} style={{ background: 'radial-gradient(circle,rgba(0,0,0,.08) 1px,transparent 1.5px) 0 0/6px 6px,#D9A56E' }}>
      {[['#FFF59E', '8%', '12%', -6], ['#BDF3E3', '36%', '20%', 5], ['#FFD0E6', '64%', '10%', -3], ['#D9CCFF', '20%', '52%', 4], ['#FFFFFF', '54%', '50%', -5]].map(([c, l, t, r], k) =>
        <div key={k} className={`${abs} h-[36%] w-[24%] shadow-[0_1px_2px_rgba(0,0,0,.2)]`} style={{ background: c as string, left: l as string, top: t as string, transform: `rotate(${r}deg)` }}><span className="mx-auto mt-[6%] block h-[16%] w-[16%] rounded-full bg-[#E64A6A]" /></div>)}</div>
    case 'frontdoor': return <div className={`${abs} inset-x-[6%] -bottom-[4%] top-[6%] rounded-t-lg border-[3px] border-[#7A4C2F] shadow-[0_3px_8px_rgba(0,0,0,.25)]`} style={{ background: 'linear-gradient(90deg,#B37A4B,#C98D5B 50%,#B37A4B)' }}>
      <div className={`${abs} inset-[10%_14%_52%] rounded-sm border-2 border-[#9A6640]`} /><div className={`${abs} inset-[56%_14%_8%] rounded-sm border-2 border-[#9A6640]`} />
      <span className={`${abs} right-[12%] top-[48%] h-[9%] w-[7%] rounded-full bg-[#FFD15C] shadow`} /><div className={`${abs} -bottom-[3px] inset-x-0 h-[4px] bg-[#FFE9A8] blur-[2px]`} /></div>
    case 'sidedoor': return <svg viewBox="0 0 70 260" preserveAspectRatio="none" className={`${abs} inset-0 h-full w-full overflow-visible drop-shadow-[-3px_3px_4px_rgba(58,42,92,.25)]`}>
      {/* a door set into the right-hand wall, drawn in perspective (the near edge is taller) */}
      <path d="M4 26 L66 4 V256 L4 246Z" fill="#7A4C2F" />
      <path d="M12 34 L62 16 V250 L12 240Z" fill="#C38955" /><path d="M12 34 L62 16 V250 L12 240Z" fill="#000" opacity=".08" />
      <path d="M20 50 L54 38 V120 L20 128Z M20 146 L54 140 V230 L20 228Z" fill="none" stroke="#9A6640" strokeWidth="3" />
      <ellipse cx="20" cy="140" rx="4" ry="6" fill="#FFD15C" stroke="#C99A2E" strokeWidth="1.5" />
      <g transform="translate(26 118)">
        <path d={locked ? 'M4 14 V9 a7 7 0 0 1 14 0 V14' : 'M4 14 V9 a7 7 0 0 1 14 0 V6'} stroke="#8C8AA3" strokeWidth="3.4" fill="none" />
        <rect x="0" y="13" width="22" height="18" rx="4" fill={locked ? '#FFC94D' : '#7DD3A8'} /><circle cx="11" cy="21" r="2.6" fill="#7A4C2F" />
      </g>
    </svg>
    default: return null
  }
}
