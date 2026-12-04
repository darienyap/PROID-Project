import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { X, RotateCcw, ArrowRight, DoorOpen, Moon } from 'lucide-react'
import GameHeader from '../../components/GameHeader'
import CompletionScreen from '../../components/CompletionScreen'
import { useProgress } from '../../hooks/useProgress'
import Scene, { OBJ_LABEL, type Obj } from './Scene'
import { MessagePuzzle, MirrorPuzzle, TrustMap, ConversationPuzzle, Drawer, Diary, FinalDoor, PIECES } from './Puzzles'

const PIECE_OF: Partial<Record<Obj, number>> = { phone: 1, mirror: 2, board: 3, laptop: 4 }
const TITLE: Record<Obj, string> = { phone:'The Unsent Message', mirror:'The Mirror of Blame', board:'The Trust Map', laptop:'Be Their Safe Person', drawer:'The Desk Drawer', diary:'The Locked Digital Diary', door:'Open the Door' }

export default function SafetyRoom() {
  const { p, patch, complete } = useProgress()
  const saved = p.room
  const hasSaved = saved.pieces.length > 0 || saved.explored.length > 0
  const [entered, setEntered] = useState(false)
  const [open, setOpen] = useState<Obj | null>(null)
  const [pieces, setPieces] = useState<Set<number>>(() => new Set(saved.pieces))
  const [explored, setExplored] = useState<Set<Obj>>(() => new Set(saved.explored as Obj[]))
  const [mirrorClear, setMirrorClear] = useState(saved.mirror)
  const [doorOpen, setDoorOpen] = useState(saved.door)
  const [finished, setFinished] = useState(false)

  // Keep room progress in saved progress so leaving the page doesn't restart it.
  useEffect(() => {
    patch(s => ({ ...s, room: { pieces: [...pieces], explored: [...explored], mirror: mirrorClear, door: doorOpen } }))
  }, [pieces, explored, mirrorClear, doorOpen, patch])

  const solve = (o: Obj) => () => { const n = PIECE_OF[o]; if (n) setPieces(s => new Set(s).add(n)); setExplored(e => new Set(e).add(o)) }
  const reset = () => { setEntered(false); setOpen(null); setPieces(new Set()); setExplored(new Set()); setMirrorClear(false); setDoorOpen(false); setFinished(false) }
  const finish = () => { complete('support'); setFinished(true); setOpen(null); setPieces(new Set()); setExplored(new Set()); setMirrorClear(false); setDoorOpen(false) }
  const solved = new Set<Obj>(explored)
  const hasPiece = (o: Obj) => { const n = PIECE_OF[o]; return n ? pieces.has(n) : explored.has(o) }
  const objs = Object.keys(OBJ_LABEL) as Obj[]

  if (finished) return (
    <div><GameHeader id="support" title="The Unsent Room" tagline="SOMETIMES, THE HARDEST STEP IS SPEAKING UP." />
      <div className="px-4 py-8"><CompletionScreen id="support" title="THE UNSENT ROOM COMPLETED" unlocked="SUPPORTIVE ALLY" onReplay={reset} replayLabel="Revisit the room" ctaLabel="ACTIVATE MY DIGITAL SHIELD" /></div></div>)

  if (!entered) return (
    <div><GameHeader id="support" title="The Unsent Room" tagline="SOMETIMES, THE HARDEST STEP IS SPEAKING UP." />
      <div className="mx-auto mt-6 max-w-3xl px-4"><div className="relative overflow-hidden rounded-3xl border border-pink/40 bg-gradient-to-br from-pink/20 via-snow to-violet/10 p-6 sm:p-10">
        <Moon aria-hidden className="absolute right-6 top-6 animate-float text-pink/40" size={64} />
        <p className="eyebrow text-pink">An exploration game</p><h2 className="h-display mt-2 text-3xl sm:text-4xl">Ari is afraid to tell anyone.</h2>
        <p className="mt-3 max-w-xl text-slate-200">Ari, 19, has discovered that an AI-generated intimate image of them is circulating online. This is a fictional story, and nothing in it is graphic. The room represents the thoughts and choices around speaking up. Explore it at your own pace, find four pieces, and open the door.</p>
        <ul className="mt-4 space-y-1.5 text-sm text-slate-300"><li>• No timers. No penalties. You can retry anything.</li><li>• Nobody has to solve puzzles to deserve help. You can skip any puzzle.</li><li>• Ari isn't escaping from being a victim. The room is about finding support.</li></ul>
        {(hasSaved || p.done.support) && <p className="mt-4 rounded-xl border border-teal/40 bg-teal/10 p-3 text-sm text-teal">
          {p.done.support ? 'You\'ve completed the Unsent Room before. Replaying won\'t award more XP, but you can revisit it anytime.' : `Welcome back. You've collected ${pieces.size} of 4 pieces so far, and your progress is saved.`}</p>}
        <div className="mt-6 flex flex-wrap gap-3"><button className="btn-pink" onClick={() => setEntered(true)}><DoorOpen aria-hidden size={16} /> {hasSaved ? 'CONTINUE IN THE ROOM' : 'ENTER THE ROOM'}</button>
          {hasSaved && <button className="btn-ghost" onClick={reset}><RotateCcw aria-hidden size={14} /> Start over</button>}
          <Link to="/actions" className="btn-ghost">Not now</Link></div>
        <p className="mt-4 text-xs text-slate-400">If this topic feels close to home, it is okay to stop. Support is on the Get Support page, and call 999 if in immediate danger.</p></div></div></div>)

  return (
    <div>
      <GameHeader id="support" title="The Unsent Room" tagline="SOMETIMES, THE HARDEST STEP IS SPEAKING UP." />
      <div className="mx-auto mt-5 max-w-5xl px-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2" aria-label={`${pieces.size} of 4 pieces collected`}>{PIECES.map(p => <span key={p.n} title={p.label} className={`grid h-10 w-10 place-items-center rounded-xl border transition ${pieces.has(p.n) ? 'border-pink bg-pink text-ink' : 'border-white/20 text-white/40'}`}><p.Icon aria-hidden size={18} /><span className="sr-only">{p.label}: {pieces.has(p.n) ? 'collected' : 'not yet found'}</span></span>)}<span className="ml-2 self-center text-sm font-bold text-slate-300">{pieces.size}/4 pieces</span></div>
          <div className="flex gap-3 text-xs"><button className="inline-flex items-center gap-1 underline text-slate-300" onClick={reset}><RotateCcw aria-hidden size={12} /> Restart room</button><Link to="/actions" className="underline text-slate-300">Leave the room</Link></div>
        </div>
        <div className="mx-auto max-w-4xl"><Scene onOpen={o => setOpen(o)} solved={new Set([...solved].filter(hasPiece))} clearedMirror={mirrorClear} doorOpen={doorOpen} /></div>
        <p className="mt-2 text-center text-sm text-slate-300">Click or tap an object. Hover to see what it is.</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Room objects">{objs.map(o => <button key={o} onClick={() => setOpen(o)} className={`rounded-full border px-3 py-2 text-xs font-bold transition ${hasPiece(o) ? 'border-teal/60 bg-teal/10 text-teal' : 'border-white/20 hover:bg-white/10'}`}>{OBJ_LABEL[o]}{hasPiece(o) ? ' ✓' : ''}</button>)}</div>
        {doorOpen && <div className="mt-6 text-center"><button className="btn-pink" onClick={finish}>Step through <ArrowRight aria-hidden size={16} /></button></div>}
      </div>

      {open && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={TITLE[open]} onKeyDown={e => { if (e.key === 'Escape') setOpen(null) }}>
        <div className="max-h-[92vh] w-full max-w-2xl animate-fadeUp overflow-y-auto rounded-t-3xl border border-pink/40 bg-navy p-5 shadow-2xl sm:rounded-3xl sm:p-7">
          <div className="mb-3 flex items-start justify-between gap-3"><div><p className="eyebrow text-pink">{OBJ_LABEL[open]}</p><h2 className="h-display text-2xl">{TITLE[open]}</h2></div>
            <button className="btn-ghost !px-3" onClick={() => setOpen(null)} aria-label="Close and return to the room" autoFocus><X aria-hidden size={18} /></button></div>
          {open === 'phone' && <MessagePuzzle solved={pieces.has(1)} onSolve={solve('phone')} />}
          {open === 'mirror' && <MirrorPuzzle solved={pieces.has(2)} onSolve={solve('mirror')} onClear={() => setMirrorClear(true)} />}
          {open === 'board' && <TrustMap solved={pieces.has(3)} onSolve={solve('board')} />}
          {open === 'laptop' && <ConversationPuzzle solved={pieces.has(4)} onSolve={solve('laptop')} />}
          {open === 'drawer' && <Drawer solved={explored.has('drawer')} onSolve={solve('drawer')} />}
          {open === 'diary' && <Diary pieces={pieces} solved={false} />}
          {open === 'door' && <FinalDoor pieces={pieces} opened={doorOpen} onOpen={() => { setDoorOpen(true); setExplored(e => new Set(e).add('door')) }} />}
          <div className="mt-5 flex justify-end"><button className="btn-ghost" onClick={() => setOpen(null)}>Back to the room</button></div>
        </div></div>}
    </div>
  )
}
