import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { actionById, type ActionId } from '../data/actions'
import { CHAPTERS } from '../data/chapters'
import { usePersistedState } from '../hooks/usePersistedState'
import { ChapterBar, ChapterIntro } from './StoryParts'
import { PIP_INTRO } from '../data/pip'
import { useProgress } from '../hooks/useProgress'
import { PipSays } from './Mascot'
import Rich from './Rich'
/** `pip={false}` hides Pip's intro bubble, for games where Pip already appears in the game itself (Safety Guard's chat). */
export default function GameHeader({ id, title, tagline, pip = true }: { id: ActionId; title: string; tagline: string; pip?: boolean }) {
  const a = actionById(id)
  const { p } = useProgress()
  const again = p.done[id]
  const c = CHAPTERS[id]
  // The chapter card shows the first time a chapter is opened (and any time from the chapter bar).
  const [seen, setSeen] = usePersistedState(`chapter.${id}`, false)
  const [reopen, setReopen] = useState(false)
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/actions" className="inline-flex items-center gap-1 text-sm text-slate-300 hover:text-white"><ArrowLeft aria-hidden size={14} /> Back to the four actions</Link>
        <ChapterBar id={id} onStory={() => setReopen(true)} />
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={`eyebrow ${a.text}`}>Chapter {c.n} · {c.title}</p>
          <h1 className="h-display text-3xl sm:text-5xl">{title}</h1>
          <p className="mt-1 text-slate-300">{tagline}</p>
        </div>
        <div className="glass max-w-md p-3 text-xs text-slate-300"><p><b className="text-white">IMDA action:</b> {a.name} · <b className="text-white">Goal:</b> {c.goal}</p><p className="mt-1"><b className="text-white">Barrier:</b> {c.barrier} <span className="opacity-70">({a.rootShort})</span></p></div>
      </div>
      {pip && <PipSays mood={again ? 'happy' : 'wave'} size={52} className="mt-4 animate-fadeUp">
        <Rich className="font-extrabold" text={again ? PIP_INTRO[id].again : PIP_INTRO[id].first} />
      </PipSays>}
      {((!seen && !again) || reopen) && <ChapterIntro id={id} onStart={() => { setSeen(true); setReopen(false) }} />}
    </div>
  )
}
