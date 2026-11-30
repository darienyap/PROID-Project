import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { actionById, STORY, type ActionId } from '../data/actions'
export default function GameHeader({ id, title, tagline }: { id: ActionId; title: string; tagline: string }) {
  const a = actionById(id)
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <Link to="/actions" className="inline-flex items-center gap-1 text-sm text-slate-300 hover:text-white"><ArrowLeft aria-hidden size={14} /> Back to the four actions</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={`eyebrow ${a.text}`}>Shield {a.n} · IMDA action: {a.name}</p>
          <h1 className="h-display text-3xl sm:text-5xl">{title}</h1>
          <p className="mt-1 text-slate-300">{tagline}</p>
        </div>
        <div className="glass max-w-md p-3 text-xs text-slate-300"><b className="text-white">Root cause addressed:</b> {a.rootCause}<br /><span className="opacity-80">{STORY[id].title}: {STORY[id].text}</span></div>
      </div>
    </div>
  )
}
