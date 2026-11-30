import { TIERS, type Tier } from '../../data/shieldionAnswerBank'
export default function RarityReveal({ tier }: { tier: Tier }) {
  const t = TIERS[tier]
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="animate-pop rounded-2xl border-2 px-5 py-3 text-center shadow-lg" style={{ borderColor: t.color, background: t.color + '22', boxShadow: `0 0 40px ${t.color}55` }}>
        <p className="text-xs font-extrabold tracking-[.2em]" style={{ color: t.color }}>{t.label}</p>
        <p className="h-display text-4xl">+{t.pts}</p>
      </div>
      <p className="max-w-[16rem] text-xs text-slate-400">Demo rarity tier from a predefined answer bank, not real community response data.</p>
    </div>
  )
}
