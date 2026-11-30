import { Award, Lock } from 'lucide-react'
export default function AchievementBadge({ name, desc, hex, earned }: { name: string; desc: string; hex: string; earned: boolean }) {
  return (
    <div className={`glass flex items-center gap-3 p-3 ${earned ? '' : 'opacity-60'}`}>
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full" style={{ background: earned ? hex : 'rgba(255,255,255,.08)', color: earned ? '#0B1626' : '#94a3b8' }}>
        {earned ? <Award aria-hidden size={24} /> : <Lock aria-hidden size={20} />}
      </div>
      <div className="min-w-0"><p className="font-bold leading-tight">{name}</p><p className="text-xs text-slate-300">{earned ? desc : 'Locked: ' + desc}</p></div>
    </div>
  )
}
