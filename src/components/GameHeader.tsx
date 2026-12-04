import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { actionById, ACTIONS, STORY, type ActionId } from '../data/actions'
import { PIP_INTRO } from '../data/pip'
import { useProgress } from '../hooks/useProgress'
import { PipSays } from './Mascot'
import Rich from './Rich'
/** `pip={false}` hides Pip's intro bubble, for games where Pip already appears in the game itself (Safety Guard's chat). */
export default function GameHeader({ id, title, tagline, pip = true }: { id: ActionId; title: string; tagline: string; pip?: boolean }) {
  const a = actionById(id)
  const { p, completed } = useProgress()
  const again = p.done[id]
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/actions" className="inline-flex items-center gap-1 text-sm text-slate-300 hover:text-white"><ArrowLeft aria-hidden size={14} /> Back to the four actions</Link>
        {/* Journey strip: the four games read as one path, not four one-offs */}
        <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-snow/80 px-3 py-1.5 text-xs font-bold shadow-sm" aria-label={`Stop ${a.n} of 4 on your journey. ${completed} completed.`}>
          <span className="flex gap-1">{ACTIONS.map(x => <span key={x.id} className={`h-2.5 rounded-full transition-all ${x.id === id ? 'w-6' : 'w-2.5'}`} style={{ background: p.done[x.id] || x.id === id ? x.hex : '#E4DCF5' }} />)}</span>
          Stop {a.n} of 4
        </Link>
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={`eyebrow ${a.text}`}>Shield {a.n} · IMDA action: {a.name}</p>
          <h1 className="h-display text-3xl sm:text-5xl">{title}</h1>
          <p className="mt-1 text-slate-300">{tagline}</p>
        </div>
        <div className="glass max-w-md p-3 text-xs text-slate-300"><b className="text-white">Root cause addressed:</b> {a.rootCause}<br /><span className="opacity-80">{STORY[id].title}: {STORY[id].text}</span></div>
      </div>
      {pip && <PipSays mood={again ? 'happy' : 'wave'} size={52} className="mt-4 animate-fadeUp">
        <Rich className="font-extrabold" text={again ? PIP_INTRO[id].again : PIP_INTRO[id].first} />
      </PipSays>}
    </div>
  )
}
