import Mascot from '../../components/Mascot'
import type { Who } from './story'

/** Dialogue portraits. Ari and Jamie are simple, friendly illustrated faces (fictional characters). */
function Ari() {
  return <svg viewBox="0 0 80 80" className="h-full w-full">
    <circle cx="40" cy="40" r="40" fill="#FFE1EE" />
    <path d="M14 80 q2-20 26-22 q24 2 26 22Z" fill="#F06BB0" /><path d="M32 58 q8 8 16 0 v6 q-8 5-16 0Z" fill="#FFB3D1" />
    <path d="M18 40 q-2-26 22-27 q24 1 22 27 q1 14-4 20 h-36 q-5-6-4-20Z" fill="#3B2A4A" />
    <ellipse cx="40" cy="40" rx="17" ry="19" fill="#F6CFB6" />
    <path d="M22 34 q6-14 18-14 q12 0 18 14 q-10-6-18-6 q-9 0-18 6Z" fill="#3B2A4A" />
    <ellipse cx="33" cy="42" rx="2.4" ry="3" fill="#2E1F4F" /><ellipse cx="47" cy="42" rx="2.4" ry="3" fill="#2E1F4F" />
    <circle cx="33.8" cy="41" r=".9" fill="#fff" /><circle cx="47.8" cy="41" r=".9" fill="#fff" />
    <ellipse cx="29" cy="49" rx="3.2" ry="1.8" fill="#FF9EC4" opacity=".8" /><ellipse cx="51" cy="49" rx="3.2" ry="1.8" fill="#FF9EC4" opacity=".8" />
    <path d="M36 51 q4 2.5 8 0" stroke="#8A4B5C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </svg>
}
function Jamie() {
  return <svg viewBox="0 0 80 80" className="h-full w-full">
    <circle cx="40" cy="40" r="40" fill="#D9F5EC" />
    <path d="M14 80 q2-20 26-22 q24 2 26 22Z" fill="#12B3A4" />
    <ellipse cx="40" cy="42" rx="17" ry="19" fill="#C98E6A" />
    {[[26, 26], [33, 21], [41, 19], [49, 21], [55, 27], [24, 34], [57, 35]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill="#2B1B12" />)}
    <ellipse cx="33" cy="43" rx="2.4" ry="3" fill="#2E1F4F" /><ellipse cx="47" cy="43" rx="2.4" ry="3" fill="#2E1F4F" />
    <circle cx="33.8" cy="42" r=".9" fill="#fff" /><circle cx="47.8" cy="42" r=".9" fill="#fff" />
    <path d="M34 51 q6 5 12 0" stroke="#5A2F22" strokeWidth="1.8" fill="none" strokeLinecap="round" />
  </svg>
}
export const NAME: Record<Who, string> = { ari: 'Ari', pip: 'Pip', jamie: 'Jamie', narrator: '' }
export const COLOR: Record<Who, string> = { ari: '#F06BB0', pip: '#8B5CF6', jamie: '#12B3A4', narrator: '#6B6190' }
export function Portrait({ who }: { who: Who }) {
  if (who === 'pip') return <div className="grid h-full w-full place-items-center rounded-full bg-[#EDE5FF]"><Mascot mood="happy" size={56} still className="h-[90%] w-auto" /></div>
  if (who === 'ari') return <Ari />
  if (who === 'jamie') return <Jamie />
  return null
}
