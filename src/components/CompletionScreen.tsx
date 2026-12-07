import { Link } from 'react-router-dom'
import { Award, Sparkles, RotateCcw } from 'lucide-react'
import { actionById, type ActionId } from '../data/actions'
import { useProgress } from '../hooks/useProgress'
import ShieldProgress from './ShieldProgress'
import { ChapterEnding } from './StoryParts'
import Mascot, { PipSays } from './Mascot'
import Rich from './Rich'
import { PIP_REMIX, PIP_GEAR } from '../data/pip'
interface Props { id: ActionId; title: string; unlocked: string; extra?: React.ReactNode; onReplay: () => void; replayLabel?: string; ctaLabel?: string }
export default function CompletionScreen({ id, title, unlocked, extra, onReplay, replayLabel = 'Replay' }: Props) {
  const a = actionById(id); const { p } = useProgress()
  return (
    <div className="mx-auto max-w-3xl animate-fadeUp text-center">
      <div className="glass p-6 sm:p-10" style={{ borderColor: a.hex + '88' }}>
        <div className="flex items-end justify-center gap-2"><ShieldProgress done={p.done} size={130} /><Mascot mood="cheer" size={80} className="-ml-4" /></div>
        <p className={`eyebrow mt-4 ${a.text}`}>{title}</p>
        <h2 className="h-display mt-1 text-3xl sm:text-4xl">{unlocked} UNLOCKED</h2>
        <ChapterEnding id={id} />
        <div className="mt-8 flex flex-wrap justify-center gap-2 text-sm font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5"><Sparkles aria-hidden size={14} /> 100 XP</span>
          <span className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-ink" style={{ background: a.hex }}><Award aria-hidden size={14} /> {a.badge} badge</span>
          <span className="rounded-full bg-white/10 px-3 py-1.5">Shield component {a.n} of 4</span>
        </div>
        <p className="mt-2 text-xs text-slate-400">XP and badges are awarded the first time you complete an experience. Replays are for practice.</p>
        <PipSays mood="cheer" size={56} className="mx-auto mt-5 w-fit text-left">
          <span className="block">Look, I got <b className="text-pink">{PIP_GEAR[id]}</b>! 🎉</span>
          <span className="mt-1 block font-normal"><Rich text={PIP_REMIX[id].text} /></span>
          {PIP_REMIX[id].to && <Link to={PIP_REMIX[id].to!} className="mt-1 inline-block text-xs font-bold text-pink underline">{PIP_REMIX[id].label}</Link>}
        </PipSays>
        {extra && <div className="mt-6 text-left">{extra}</div>}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button className="btn-ghost" onClick={onReplay}><RotateCcw aria-hidden size={16} /> {replayLabel}</button>
          <Link to="/dashboard" className="btn-ghost">My Shield</Link>
        </div>
      </div>
    </div>
  )
}
