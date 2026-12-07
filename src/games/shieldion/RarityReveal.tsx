import { TIERS, type Tier } from '../../data/shieldionAnswerBank'
/** Rarity reveal: less common answers score more; every tier gets a positive line so Common never reads as "wrong". */
export default function RarityReveal({ tier }: { tier: Tier }) {
  const t = TIERS[tier]
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="animate-pop rounded-2xl border-2 px-5 py-3 text-center shadow-lg" style={{ borderColor: t.color, background: t.color + '22', boxShadow: `0 0 40px ${t.color}55` }}>
        <p className="text-xs font-extrabold tracking-[.2em]" style={{ color: t.color }}>{t.label}</p>
        <p className="h-display text-4xl">+{t.pts}</p>
      </div>
      <div className="max-w-[17rem]">
        <p className="text-sm font-bold text-emerald-300">Correct!</p>
        <p className="text-sm text-slate-300">{t.blurb}</p>
        <p className="mt-1 text-[11px] text-slate-400">Demo rarity tier from a predefined answer bank, not real player data.</p>
      </div>
    </div>
  )
}
