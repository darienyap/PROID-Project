import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { X, RotateCcw, DoorOpen, Moon, Lock, Check, Sparkles } from 'lucide-react'
import GameHeader from '../../components/GameHeader'
import CompletionScreen from '../../components/CompletionScreen'
import Mascot from '../../components/Mascot'
import { useProgress } from '../../hooks/useProgress'
import RoomWorld from './RoomWorld'
import { ROOM_INTRO, OUTRO, ROOM_READY, OBJECTIVE, ALL_SPARKS, type Line, type Spark } from './story'
import { sfx, setSoundOn } from './sfx'
import { usePersistedState } from '../../hooks/usePersistedState'
import { MessagePuzzle, MirrorPuzzle, TrustMap, ConversationPuzzle, Drawer, Diary } from './Puzzles'
import { ROOMS, PUZZLE_INFO, Keypad, PipHint, digitFor, CLUE_NAME, EvidencePuzzle, FinalPlan, type PuzzleId } from './Rooms'

/**
 * The Unsent Room: a four-room escape. Each room's puzzles drop clue cards (digits); the clues open that room's keypad door.
 * Room 1 Bedroom (fear + self-blame) → Room 2 Evidence Desk (safe receipts) → Room 3 Hallway of Help (who can help, reaching out) → Front Door (plan the next steps).
 */
const newSeed = () => Math.floor(Math.random() * 1e6) + 1
/** A fresh seed whose door codes all differ from the previous run's, so a remembered code never works again. */
const freshSeed = (prev: number) => {
  const codes = (sd: number) => ROOMS.slice(0, 3).map(r => r.puzzles.map(x => digitFor(sd, x)).join(''))
  const old = codes(prev)
  for (let i = 0; i < 50; i++) { const sd = newSeed(); if (codes(sd).every((c, k) => c !== old[k])) return sd }
  return newSeed()
}
type Open = PuzzleId | 'diary' | 'door' | 'final' | 'journal' | null

export default function SafetyRoom() {
  const { p, patch, complete } = useProgress()
  // Older saves used a different shape, so fill any missing fields.
  const saved = { stage: 0, solved: [] as string[], mirror: false, seed: 0, sparks: [] as string[], time: 0, runSparks: 0, best: 0, ...(p.room as Partial<typeof p.room>) }
  const hasSaved = saved.stage > 0 || saved.solved.length > 0
  const [entered, setEntered] = useState(false)
  const [stage, setStage] = useState(saved.stage)
  const [solved, setSolved] = useState<Set<PuzzleId>>(() => new Set(saved.solved as PuzzleId[]))
  const [mirrorClear, setMirrorClear] = useState(saved.mirror)
  const [seed, setSeed] = useState(saved.seed || newSeed())
  const [open, setOpen] = useState<Open>(null)
  const [finished, setFinished] = useState(false)
  const [sparks, setSparks] = useState<Set<string>>(() => new Set(saved.sparks))
  const [queue, setQueue] = useState<Line[]>([])
  const [sound, setSound] = usePersistedState('room.sound', true)
  const [confetti, setConfetti] = useState(0)
  const [time, setTime] = useState(saved.time)          // active seconds this run (only counts while playing)
  const [runSparks, setRunSparks] = useState(saved.runSparks)
  const [best, setBest] = useState(saved.best)
  const [report, setReport] = useState<{ time: number; sparks: number; pb: boolean } | null>(null)
  const [reward, setReward] = useState<{ k: number; name: string; digit: number } | null>(null)
  const introFor = useRef(-1)
  useEffect(() => { setSoundOn(sound) }, [sound])
  const say = (lines: Line[]) => setQueue(q => [...q, ...lines])
  // Each room opens with a short scene (once per visit to that room).
  useEffect(() => { if (entered && introFor.current !== stage) { introFor.current = stage; say(ROOM_INTRO[stage]) } }, [entered, stage])

  // Keep progress so leaving the page doesn't restart the escape.
  useEffect(() => { patch(s => ({ ...s, room: { stage, solved: [...solved], mirror: mirrorClear, seed, sparks: [...sparks], time, runSparks, best } })) }, [stage, solved, mirrorClear, seed, sparks, time, runSparks, best, patch])
  useEffect(() => {
    if (!entered || finished) return
    const t = setInterval(() => { if (document.visibilityState === 'visible') setTime(x => x + 1) }, 1000)
    return () => clearInterval(t)
  }, [entered, finished])

  const room = ROOMS[stage]
  const solve = (id: PuzzleId) => () => {
    if (solved.has(id)) return
    const n = new Set(solved).add(id)
    setSolved(n); sfx.solve(); setReward({ k: Date.now(), name: CLUE_NAME[id], digit: digitFor(seed, id) })
    say([...OUTRO[id], ...(ROOMS[stage].puzzles.every(x => n.has(x)) ? ROOM_READY : [])])
  }
  const onSpark = useCallback((sp: Spark) => { setSparks(s => new Set(s).add(sp.id)); setRunSparks(n => n + 1) }, [])
  const advance = useCallback(() => setQueue(q => q.slice(1)), [])
  const clear = () => { setStage(0); setSolved(new Set()); setMirrorClear(false); setSeed(freshSeed(seed)); setOpen(null); setQueue([]); introFor.current = -1; setTime(0); setRunSparks(0) }
  const reset = () => { clear(); setEntered(false); setFinished(false) }
  const finish = () => {
    const pb = !best || time < best
    setReport({ time, sparks: runSparks, pb }); if (pb) setBest(time)
    complete('support'); clear(); setFinished(true)
  }
  const unlock = () => { setOpen(null); sfx.unlock(); setConfetti(c => c + 1); setStage(s => s + 1) }
  // Diary entries open as the matching puzzles are solved (phone, mirror, board, laptop).
  const diaryPieces = new Set((['phone', 'mirror', 'board', 'laptop'] as PuzzleId[]).map((id, i) => solved.has(id) ? i + 1 : 0).filter(Boolean))
  const roomDone = room.puzzles.every(x => solved.has(x))
  const objective = room.puzzles.find(x => !solved.has(x)) ?? (stage < 3 ? 'door' : 'final')
  const header = <GameHeader id="support" title="The Unsent Room" tagline="SOMETIMES, THE HARDEST STEP IS SPEAKING UP." />

  if (finished) return (
    <div>{header}
      <div className="px-4 py-8"><CompletionScreen id="support" title="YOU ESCAPED THE UNSENT ROOM" unlocked="SUPPORTIVE ALLY" extra={report && <EscapeReport {...report} best={best} total={ALL_SPARKS.length} journal={sparks.size} />} onReplay={reset} replayLabel="Play again (new codes)" ctaLabel="ACTIVATE MY DIGITAL SHIELD" /></div></div>)

  if (!entered) return (
    <div>{header}
      <div className="mx-auto mt-6 max-w-3xl px-4"><div className="relative overflow-hidden rounded-3xl border border-pink/40 bg-gradient-to-br from-pink/20 via-snow to-violet/10 p-6 sm:p-10">
        <Moon aria-hidden className="absolute right-6 top-6 animate-float text-pink/40" size={64} />
        <p className="eyebrow text-pink">A digital escape room</p><h2 className="h-display mt-2 text-3xl sm:text-4xl">Ari is afraid to tell anyone.</h2>
        <p className="mt-3 max-w-xl text-slate-200">Ari's fake image has been taken down, but Ari feels ashamed and has stopped talking to everyone. It's fictional and nothing is graphic. Escape <b>four rooms</b>: solve puzzles, collect clue cards, crack each door's code.</p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{ROOMS.map((r, i) => <div key={r.id} className="rounded-2xl bg-snow/80 p-3 text-center shadow-sm"><p className="text-2xl">{r.emoji}</p><p className="text-xs font-bold">{i + 1}. {r.name}</p></div>)}</div>
        <ul className="mt-4 space-y-1 text-sm text-slate-300"><li>• No timers. No penalties. Pip has hints if you get stuck.</li><li>• Every puzzle can be skipped. Nobody has to solve anything to deserve help.</li><li>• New door codes every time you play.</li></ul>
        {(hasSaved || p.done.support) && <p className="mt-4 rounded-xl border border-teal/40 bg-teal/10 p-3 text-sm text-teal">
          {hasSaved ? `Welcome back. You're in room ${saved.stage + 1} of 4: ${ROOMS[saved.stage].name}.` : 'You\'ve escaped before. Replaying won\'t award more XP, but the codes are new.'}</p>}
        <div className="mt-6 flex flex-wrap gap-3"><button className="btn-pink" onClick={() => setEntered(true)}><DoorOpen aria-hidden size={16} /> {hasSaved ? 'CONTINUE THE ESCAPE' : 'ENTER THE FIRST ROOM'}</button>
          {hasSaved && <button className="btn-ghost" onClick={reset}><RotateCcw aria-hidden size={14} /> Start over</button>}
          <Link to="/actions" className="btn-ghost">Not now</Link></div>
        <p className="mt-4 text-xs text-slate-400">If this topic feels close to home, it is okay to stop. Support is on the Get Support page, and call 999 if in immediate danger.</p></div></div></div>)

  const doorClick = () => setOpen('door')
  return (
    <div>
      {header}
      <div className="mx-auto mt-5 max-w-5xl px-4">
        {/* Room map */}
        <ol className="flex items-center gap-1 sm:gap-2" aria-label="Rooms">{ROOMS.map((r, i) => <li key={r.id} className="flex flex-1 items-center gap-1 sm:gap-2">
          <span className={`flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 px-2 py-2 text-xs font-bold transition ${i < stage ? 'border-emerald-400/50 bg-emerald-500/10' : i === stage ? 'border-pink bg-pink/10' : 'border-white/10 text-slate-400'}`} aria-current={i === stage ? 'step' : undefined}>
            <span aria-hidden>{i < stage ? <Check size={14} /> : i > stage ? <Lock size={13} /> : r.emoji}</span><span className="hidden sm:inline">{r.name}</span><span className="sm:hidden">{i + 1}</span></span></li>)}</ol>

        <div key={stage} className="mt-4 animate-fadeUp">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="max-w-2xl"><p className="eyebrow text-pink">Room {stage + 1} of 4</p><h2 className="h-display text-2xl sm:text-3xl">{room.emoji} {room.name}</h2><p className="mt-1 text-sm text-slate-300">{room.goal}</p></div>
            <PipHint key={stage} room={room} />
          </div>

          <div className="mt-4"><RoomWorld stage={stage} seed={seed} roomName={room.name} solved={solved} roomDone={roomDone} mirrorClear={mirrorClear} paused={open !== null} onUse={t => setOpen(t)}
            objective={objective} roomTitle={`Room ${stage + 1} · ${room.name}`} reward={reward}
            steps={[...room.puzzles.map(x => ({ text: OBJECTIVE[x], state: solved.has(x) ? 'done' as const : x === objective ? 'now' as const : 'next' as const })),
              { text: stage < 3 ? 'Unlock the door' : OBJECTIVE.final, state: objective === 'door' || objective === 'final' ? 'now' as const : 'next' as const }]}
            clues={room.puzzles.map(x => ({ name: CLUE_NAME[x], digit: solved.has(x) ? digitFor(seed, x) : null }))}
            dialogue={open === null ? queue[0] ?? null : null} onAdvance={advance} collected={sparks} onSpark={onSpark}
            sound={sound} onToggleSound={() => setSound(v => !v)} onJournal={() => setOpen('journal')} /></div>
          {/* Accessible shortcut: open anything in the room without walking */}
          <details className="mt-3 text-sm"><summary className="cursor-pointer font-bold text-slate-400">Prefer not to walk? Open objects directly</summary>
            <div className="mt-2 flex flex-wrap gap-2">
              {room.puzzles.map(x => <button key={x} onClick={() => setOpen(x)} className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold ${solved.has(x) ? 'border-emerald-400/50 text-emerald-300' : 'border-white/15 bg-snow'}`}>{PUZZLE_INFO[x].emoji} {PUZZLE_INFO[x].label}{solved.has(x) ? ' ✓' : ''}</button>)}
              {stage === 0 && <button onClick={() => setOpen('diary')} className="rounded-full border-2 border-white/15 bg-snow px-3 py-1.5 text-xs font-bold">📔 Diary</button>}
              {stage < 3 ? <button onClick={doorClick} className="rounded-full border-2 border-white/15 bg-snow px-3 py-1.5 text-xs font-bold">{roomDone ? '🚪 Enter the code' : '🔒 Door'}</button>
                : <button onClick={() => setOpen('final')} className="rounded-full border-2 border-white/15 bg-snow px-3 py-1.5 text-xs font-bold">🚪 Front door</button>}
            </div></details>

          <div className="mt-4 flex gap-3 text-xs"><button className="inline-flex items-center gap-1 text-slate-300 underline" onClick={() => { clear() }}><RotateCcw aria-hidden size={12} /> Restart the escape</button><Link to="/actions" className="text-slate-300 underline">Leave for now (progress saved)</Link></div>
        </div>
      </div>

      {confetti > 0 && createPortal(<div key={confetti} aria-hidden className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">{[...Array(40)].map((_, k) =>
        <span key={k} className="absolute top-0 h-3 w-2 rounded-sm" style={{ left: `${(k * 37) % 100}%`, background: ['#F06BB0', '#8B5CF6', '#12B3A4', '#FFC94D', '#FF6B7A'][k % 5], animation: `confetti ${1.6 + (k % 7) * .2}s ${(k % 5) * .08}s ease-in forwards` }} />)}</div>, document.body)}
      {open && createPortal(<div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" onKeyDown={e => { if (e.key === 'Escape') setOpen(null) }}>
        <div className="max-h-[92vh] w-full max-w-2xl animate-fadeUp overflow-y-auto rounded-t-3xl border border-pink/40 bg-navy p-5 shadow-2xl sm:rounded-3xl sm:p-7">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div><p className="eyebrow text-pink">{room.name}</p><h2 className="h-display text-2xl">{open === 'journal' ? 'Spark journal' : open === 'final' ? 'The front door' : open === 'door' ? 'The door' : open === 'diary' ? '📔 Ari\'s diary' : PUZZLE_INFO[open].title}</h2></div>
            <button className="btn-ghost !px-3" onClick={() => setOpen(null)} aria-label="Close and return to the room" autoFocus><X aria-hidden size={18} /></button></div>
          {open === 'phone' && <MessagePuzzle solved={solved.has('phone')} onSolve={solve('phone')} />}
          {open === 'mirror' && <MirrorPuzzle solved={solved.has('mirror')} onSolve={solve('mirror')} onClear={() => setMirrorClear(true)} />}
          {open === 'evidence' && <EvidencePuzzle solved={solved.has('evidence')} onSolve={solve('evidence')} />}
          {open === 'drawer' && <Drawer solved={solved.has('drawer')} onSolve={solve('drawer')} />}
          {open === 'board' && <TrustMap solved={solved.has('board')} onSolve={solve('board')} />}
          {open === 'laptop' && <ConversationPuzzle solved={solved.has('laptop')} onSolve={solve('laptop')} />}
          {open === 'diary' && <Diary pieces={diaryPieces} solved={false} />}
          {open === 'journal' && <div><p className="text-sm text-slate-300">Each glowing spark you walk over saves a real tip here. {sparks.size} of {ALL_SPARKS.length} found{sparks.size < ALL_SPARKS.length ? ', some are tucked in corners' : '. You found them all!'}.</p>
            <ul className="mt-3 space-y-2">{ALL_SPARKS.map((sp, k) => sparks.has(sp.id)
              ? <li key={sp.id} className="flex gap-2 rounded-2xl border-2 border-sun/50 bg-sun/10 p-3 text-sm"><Sparkles aria-hidden size={16} className="mt-0.5 shrink-0 text-amber-300" />{sp.tip}</li>
              : <li key={sp.id} className="flex gap-2 rounded-2xl border-2 border-dashed border-white/10 p-3 text-sm text-slate-400"><Lock aria-hidden size={14} className="mt-0.5 shrink-0" />Spark {k + 1} · Room {Math.floor(k / 3) + 1}</li>)}</ul></div>}
          {open === 'final' && <><p className="mb-4 text-sm text-slate-300">Jamie is waiting outside. Before Ari opens the door, help them plan the next three small steps.</p><FinalPlan onDone={finish} /></>}
          {open === 'door' && (roomDone ? <Keypad room={room} seed={seed} onUnlock={unlock} />
            : <div className="py-4 text-center"><Mascot mood="think" size={64} className="mx-auto" /><p className="mt-2 font-semibold">The door is locked with a {room.puzzles.length}-digit code.</p>
              <p className="mt-1 text-sm text-slate-300">Solve the {room.puzzles.map(x => PUZZLE_INFO[x].label.toLowerCase()).join(' and ')} puzzles to find the clue cards.</p></div>)}
          {open !== 'door' && open !== 'diary' && open !== 'final' && open !== 'journal' && solved.has(open) && <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-pink/40 bg-pink/10 p-3 text-sm font-bold">
            <span>Clue card found: <span className="h-display text-2xl text-pink">{digitFor(seed, open)}</span><span className="block text-xs font-semibold text-slate-300">It's saved under CLUES at the top of the game.</span></span>
            <button className="btn-pink !min-h-[40px] !py-2" onClick={() => setOpen(null)}>Keep exploring</button></div>}
          <div className="mt-5 flex justify-end"><button className="btn-ghost" onClick={() => setOpen(null)}>Back to the room</button></div>
        </div></div>, document.body)}
    </div>
  )
}

const mmss = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
/** End-of-run card: time, sparks, a playful rank and personal best. */
function EscapeReport({ time, sparks, pb, best, total, journal }: { time: number; sparks: number; pb: boolean; best: number; total: number; journal: number }) {
  const rank = sparks >= total ? 'Completionist' : sparks >= 8 ? 'Explorer' : time < 300 ? 'Speedrunner' : sparks >= 4 ? 'Curious Mind' : 'First Escape'
  return <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-pink via-violet to-teal p-[3px]">
    <div className="rounded-[1.4rem] bg-snow p-5 text-center">
      <p className="text-xs font-extrabold uppercase tracking-widest text-pink">Escape report</p>
      <p className="h-display mt-1 text-3xl">{rank}</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[['Time', mmss(time)], ['Sparks', `${sparks}/${total}`], ['Best', best ? mmss(best) : mmss(time)]].map(([l, v]) =>
          <div key={l} className="rounded-2xl bg-white/5 p-3"><p className="h-display text-2xl">{v}</p><p className="text-[11px] font-bold text-slate-400">{l}</p></div>)}
      </div>
      {pb && <p className="mt-3 inline-block animate-pop rounded-full bg-sun/30 px-3 py-1 text-xs font-extrabold text-amber-200">New personal best!</p>}
      <p className="mt-3 text-sm text-slate-300">{journal < total ? `Journal: ${journal}/${total} tips found. Sparks show up in new spots every run.` : 'Your journal is complete. Legend.'}</p>
    </div>
  </div>
}
