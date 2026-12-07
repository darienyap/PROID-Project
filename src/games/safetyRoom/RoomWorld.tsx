import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Hand, Check, Sparkles, Volume2, VolumeX } from 'lucide-react'
import Mascot from '../../components/Mascot'
import type { PuzzleId } from './Rooms'
import { Look, type Kind } from './Furniture'
import type { PropName } from './Props'
import { sparksFor, ALL_SPARKS, type Line, type Spark } from './story'
import { Portrait, NAME, COLOR } from './Portraits'
import { sfx } from './sfx'

/**
 * A small top-down world: walk Pip around with WASD / arrow keys (or the on-screen pad), press E near an object to use it.
 * Coordinates are in "room units": every room is 160 wide × 100 tall, and the top 16 units are the back wall.
 */
export type Target = PuzzleId | 'diary' | 'door' | 'final'
interface Item {
  id?: Target; label?: string; prop?: PropName; kind: Kind
  x: number; y: number; w: number; h: number
  solid?: boolean; wall?: boolean; under?: boolean
  at?: [number, number] // where Pip stands to use it (defaults to just in front)
}
const W = 160, H = 100, SPEED = 48, REACH = 15, ZOOM = 1.25
const DOOR: Item = { id: 'door', label: 'Door', kind: 'sidedoor', x: 153, y: 48, w: 7, h: 30, solid: true, at: [145, 70] }
/** Shorthands: a floor prop (casts a shadow), something sitting on furniture (always drawn on top), a wall decoration. */
const floor = (prop: PropName, x: number, y: number, w: number, h: number, solid = true): Item => ({ kind: 'prop', prop, x, y, w, h, solid })
const on = (prop: PropName, x: number, y: number, w: number, h: number): Item => ({ kind: 'gadget', prop, x, y, w, h })
const hang = (prop: PropName, x: number, y: number, w: number, h: number): Item => ({ kind: 'wallprop', prop, x, y, w, h, wall: true })

/** Each room: floor, wallpaper, where Pip starts, and its furniture (drawn in Furniture.tsx / Props.tsx). */
const ROOM_MAPS: { floor: string; wall: string; spawn: [number, number]; items: Item[] }[] = [
  { // 0 · Bedroom
    floor: 'repeating-linear-gradient(90deg,rgba(120,70,30,.10) 0 1px,transparent 1px 26px),repeating-linear-gradient(0deg,rgba(255,255,255,.18) 0 2px,transparent 2px 9px),linear-gradient(180deg,#EBCBA6,#E2BC92)',
    wall: 'repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 6px,transparent 6px 16px),linear-gradient(180deg,#F7CFE3,#EDB7D3)', spawn: [72, 66],
    items: [
      // sunlight from the window glass (x 90–108) falling down and to the right
      { kind: 'beam', x: 88, y: 16, w: 56, h: 58, under: true },
      hang('lights', 0, 0, 52, 5),
      hang('painting', 18, 4, 13, 10),
      { id: 'mirror', label: 'Mirror', kind: 'mirror', x: 56, y: 1, w: 14, h: 14, wall: true },
      { kind: 'window', x: 90, y: 2, w: 18, h: 11, wall: true },
      hang('poster', 116, 2, 8, 12),
      hang('wallshelf', 128, 3, 22, 10),
      { label: 'Bed', kind: 'bed', x: 6, y: 17, w: 30, h: 36, solid: true },
      on('teddy', 23, 37, 9, 9),
      { kind: 'nightstand', x: 37, y: 19, w: 11, h: 11, solid: true },
      on('lamp', 38, 11, 9, 11),
      { kind: 'desk', x: 100, y: 17, w: 40, h: 14, solid: true },
      { id: 'phone', label: 'Phone', ...on('phone', 114, 16, 6, 9), at: [119, 38] },
      on('mug', 103, 17, 7, 7),
      on('candle', 131, 15, 6, 9),
      floor('chair', 124, 33, 9, 9),
      { id: 'diary', label: 'Diary', kind: 'shelf', x: 143, y: 30, w: 12, h: 26, solid: true, at: [136, 44] },
      { kind: 'rug', x: 48, y: 52, w: 50, h: 28, under: true },
      floor('slippers', 10, 55, 9, 7, false),
      floor('basket', 6, 64, 11, 10),
      floor('tallplant', 5, 80, 12, 16),
      DOOR,
    ] },
  { // 1 · Evidence desk (study)
    floor: 'repeating-linear-gradient(0deg,rgba(60,90,140,.08) 0 1px,transparent 1px 14px),linear-gradient(180deg,#DCE8F6,#CFDDF0)',
    wall: 'radial-gradient(circle,rgba(255,255,255,.45) 1.5px,transparent 2px) 0 0/14px 14px,linear-gradient(180deg,#CFE7F7,#B9D8EE)', spawn: [16, 84],
    items: [
      hang('wallshelf', 14, 3, 24, 10),
      hang('calendar', 42, 3, 9, 10),
      hang('sconce', 100, 3, 6, 10),
      hang('clock', 116, 3, 10, 10),
      hang('painting2', 134, 3, 13, 10),
      { kind: 'desk', x: 56, y: 17, w: 46, h: 15, solid: true },
      on('lamp', 57, 11, 9, 11),
      { id: 'evidence', label: 'Laptop', ...on('laptop', 72, 14, 15, 12), at: [79, 39] },
      on('mug', 92, 17, 7, 7),
      floor('chair', 89, 33, 9, 9),
      { id: 'drawer', label: 'Drawer', kind: 'cabinet', x: 6, y: 40, w: 14, h: 24, solid: true, at: [27, 53] },
      on('globe', 8, 32, 10, 12),
      { kind: 'box', x: 128, y: 19, w: 13, h: 12, solid: true },
      { kind: 'box', x: 131, y: 14, w: 9, h: 7 },
      { kind: 'rug', x: 40, y: 58, w: 46, h: 24, under: true },
      { label: 'Beanbag', kind: 'beanbag', x: 106, y: 58, w: 22, h: 15, solid: true },
      floor('lamp', 132, 56, 9, 12),
      floor('tallplant', 140, 82, 12, 16),
      floor('basket', 28, 84, 10, 9),
      DOOR,
    ] },
  { // 2 · Hallway of help
    floor: 'repeating-linear-gradient(90deg,rgba(90,70,140,.09) 0 1px,transparent 1px 30px),linear-gradient(180deg,#E8E2F7,#DDD4F0)',
    wall: 'repeating-linear-gradient(90deg,rgba(255,255,255,.4) 0 3px,transparent 3px 22px),linear-gradient(180deg,#DDF3E8,#C3E8D6)', spawn: [16, 50],
    items: [
      { id: 'board', label: 'Noticeboard', kind: 'board', x: 22, y: 1, w: 32, h: 14, wall: true, at: [38, 25] },
      hang('sconce', 60, 3, 6, 10),
      hang('coats', 70, 1, 17, 14),
      hang('painting3', 98, 3, 13, 10),
      hang('sconce', 122, 3, 6, 10),
      { kind: 'runner', x: 18, y: 40, w: 124, h: 16, under: true },
      { kind: 'console', x: 92, y: 18, w: 26, h: 9, solid: true },
      on('vase', 100, 9, 9, 12),
      on('keybowl', 109, 17, 8, 5),
      { label: 'Bench', kind: 'bench', x: 96, y: 66, w: 36, h: 10, solid: true },
      { id: 'laptop', label: 'Tablet', ...on('tablet', 106, 61, 12, 8), at: [113, 58] },
      on('succulent', 124, 60, 6, 8),
      floor('umbrella', 6, 20, 7, 12),
      floor('shoes', 6, 74, 12, 9),
      floor('tallplant', 140, 18, 12, 16),
      floor('plant', 60, 82, 10, 12),
      DOOR,
    ] },
  { // 3 · Front door
    floor: 'repeating-conic-gradient(from 45deg,#FFF3D6 0 25%,#FBE7BC 0 50%) 0 0/24px 24px',
    wall: 'repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 8px,transparent 8px 20px),linear-gradient(180deg,#FFE3BD,#FFD29C)', spawn: [80, 84],
    items: [
      { id: 'final', label: 'Front door', kind: 'frontdoor', x: 68, y: 0, w: 24, h: 16, wall: true, at: [80, 26] },
      { kind: 'mat', x: 67, y: 17, w: 26, h: 8, under: true },
      hang('sconce', 60, 3, 6, 10),
      hang('sconce', 94, 3, 6, 10),
      hang('painting', 28, 3, 13, 10),
      hang('clock', 112, 3, 10, 10),
      hang('coats', 136, 1, 17, 14),
      { label: 'Shoe cabinet', kind: 'shoecab', x: 14, y: 18, w: 24, h: 11, solid: true },
      on('succulent', 30, 11, 6, 8),
      floor('shoes', 18, 31, 10, 7, false),
      floor('umbrella', 104, 17, 7, 12),
      { kind: 'console', x: 116, y: 18, w: 22, h: 9, solid: true },
      on('keybowl', 119, 16, 9, 5),
      on('vase', 129, 9, 8, 12),
      floor('tallplant', 5, 82, 12, 16),
      floor('tallplant', 143, 82, 12, 16),
      floor('basket', 40, 86, 10, 9),
    ] },
]
const VERB: Record<Target, string> = {
  phone: 'Check the phone', mirror: 'Look in the mirror', diary: 'Read the diary', evidence: 'Open the laptop', drawer: 'Open the drawer',
  board: 'Read the noticeboard', laptop: 'Pick up the tablet', door: 'Try the door', final: 'Open the front door',
}
const spotOf = (i: Item): [number, number] => i.at ?? [i.x + i.w / 2, i.y + i.h + 6]
const pct = (v: number, of: number) => `${(v / of) * 100}%`

export interface Clue { name: string; digit: number | null }
export interface Step { text: string; state: 'done' | 'now' | 'next' }
export interface Reward { k: number; name: string; digit: number }

export default function RoomWorld({ stage, seed, roomName, solved, roomDone, mirrorClear, paused, onUse, objective, steps, roomTitle, clues, reward, dialogue, onAdvance, collected, onSpark, sound, onToggleSound, onJournal }: {
  stage: number; seed: number; roomName: string; solved: Set<PuzzleId>; roomDone: boolean; mirrorClear: boolean; paused: boolean; onUse: (t: Target) => void
  objective: Target | null; steps: Step[]; roomTitle: string; clues: Clue[]; reward: Reward | null
  dialogue: Line | null; onAdvance: () => void
  collected: Set<string>; onSpark: (s: Spark) => void
  sound: boolean; onToggleSound: () => void; onJournal: () => void
}) {
  const map = ROOM_MAPS[stage]
  const [pos, setPos] = useState<[number, number]>(map.spawn)
  const [face, setFace] = useState<1 | -1>(1)
  const [moving, setMoving] = useState(false)
  const [banner, setBanner] = useState(true)
  const [nudge, setNudge] = useState<string | null>(null)
  const [tip, setTip] = useState<string | null>(null)
  const [shown, setShown] = useState(0) // typewriter: characters of the current line shown
  const [walked, setWalked] = useState(false)
  const [listOpen, setListOpen] = useState(true)
  const stepKey = steps.map(x => x.state).join()
  useEffect(() => { setListOpen(true); const t = setTimeout(() => setListOpen(false), 4500); return () => clearTimeout(t) }, [stepKey, stage])
  const [rewardOn, setRewardOn] = useState<Reward | null>(null)
  const [puffs, setPuffs] = useState<{ k: number; x: number; y: number }[]>([])
  const keys = useRef(new Set<string>())
  const posRef = useRef(pos)
  const frame = useRef<HTMLDivElement>(null)
  const got = useRef(collected); got.current = collected
  const frozen = paused || !!dialogue
  const roomSparks = sparksFor(stage, seed)
  const sparks = roomSparks.filter(sp => !collected.has(sp.id))

  // new room: respawn, show its name, bring the game into view
  useEffect(() => { posRef.current = map.spawn; setPos(map.spawn); setBanner(true); if (frame.current) window.scrollTo({ top: frame.current.getBoundingClientRect().top + window.scrollY - 84, behavior: 'smooth' }); const t = setTimeout(() => setBanner(false), 1600); return () => clearTimeout(t) }, [stage, map.spawn])
  useEffect(() => { if (!nudge) return; const t = setTimeout(() => setNudge(null), 1600); return () => clearTimeout(t) }, [nudge])
  // clue card reward: shown once the puzzle window closes, then it settles into the CLUES panel
  const rewardSeen = useRef(0)
  useEffect(() => { if (reward && !paused && rewardSeen.current !== reward.k) { rewardSeen.current = reward.k; setRewardOn(reward) } }, [reward, paused])
  useEffect(() => { if (!rewardOn) return; const t = setTimeout(() => setRewardOn(null), 2300); return () => clearTimeout(t) }, [rewardOn])
  useEffect(() => { setRewardOn(null) }, [stage])
  useEffect(() => { if (!tip) return; const t = setTimeout(() => setTip(null), 4200); return () => clearTimeout(t) }, [tip])
  // typewriter
  useEffect(() => { setShown(0) }, [dialogue])
  useEffect(() => {
    if (!dialogue || shown >= dialogue.text.length) return
    const t = setTimeout(() => { setShown(n => Math.min(n + 2, dialogue.text.length)); if (shown % 6 === 0 && dialogue.who !== 'narrator') sfx.talk() }, 22)
    return () => clearTimeout(t)
  }, [dialogue, shown])
  const advance = useCallback(() => { if (!dialogue) return; if (shown < dialogue.text.length) setShown(dialogue.text.length); else onAdvance() }, [dialogue, shown, onAdvance])

  const usable = map.items.filter(i => i.id)
  const near = frozen ? undefined : usable.map(i => ({ i, d: Math.hypot(spotOf(i)[0] - pos[0], spotOf(i)[1] - pos[1]) })).filter(x => x.d < REACH).sort((a, b) => a.d - b.d)[0]?.i
  const use = useCallback((i?: Item) => { if (i?.id) { sfx.open(); onUse(i.id) } }, [onUse])

  // keyboard
  useEffect(() => {
    const MAP: Record<string, string> = { w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right' }
    const down = (e: KeyboardEvent) => {
      if (paused) return
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const k = e.key.toLowerCase()
      if (k === 'e' || k === 'enter' || k === ' ') { if (dialogue) { e.preventDefault(); advance() } else if (near) { e.preventDefault(); use(near) } }
      else if (MAP[k] && !dialogue) { keys.current.add(MAP[k]); e.preventDefault() }
    }
    const up = (e: KeyboardEvent) => { const k = MAP[e.key.toLowerCase()]; if (k) keys.current.delete(k) }
    const clear = () => keys.current.clear()
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', clear)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear) }
  }, [paused, dialogue, near, use, advance])
  useEffect(() => { if (frozen) { keys.current.clear(); setMoving(false) } }, [frozen])

  // movement loop: walking, collisions, footsteps, spark pickups
  useEffect(() => {
    if (frozen) return
    const solid = map.items.filter(i => i.solid && !i.wall)
    const hits = (x: number, y: number) => solid.some(r => x + 4 > r.x && x - 4 < r.x + r.w && y + 1 > r.y && y - 5 < r.y + r.h)
    let raf = 0, last = performance.now(), wasMoving = false, stepT = 0
    const taken = new Set<string>()
    const step = (t: number) => {
      const dt = Math.min((t - last) / 1000, .05); last = t
      const k = keys.current
      let dx = (k.has('right') ? 1 : 0) - (k.has('left') ? 1 : 0), dy = (k.has('down') ? 1 : 0) - (k.has('up') ? 1 : 0)
      const mv = dx !== 0 || dy !== 0
      if (mv) {
        const n = Math.hypot(dx, dy); dx /= n; dy /= n
        let [x, y] = posRef.current
        const nx = Math.min(Math.max(x + dx * SPEED * dt, 7), W - 7), ny = Math.min(Math.max(y + dy * SPEED * dt, 22), H - 4)
        if (!hits(nx, y)) x = nx
        if (!hits(x, ny)) y = ny
        posRef.current = [x, y]; setPos([x, y])
        if (dx) setFace(dx > 0 ? 1 : -1)
        setWalked(true)
        stepT += dt; if (stepT > .28) { stepT = 0; sfx.step(); const k = t; setPuffs(p => [...p.slice(-5), { k, x: x - dx * 3, y: y - .5 }]) }
        const sp = sparksFor(stage, seed).find(s => !got.current.has(s.id) && !taken.has(s.id) && Math.hypot(s.x - x, s.y - y) < 7)
        if (sp) { taken.add(sp.id); sfx.spark(); onSpark(sp); setTip(sp.tip) }
      }
      if (mv !== wasMoving) { wasMoving = mv; setMoving(mv) }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [frozen, map, stage, onSpark, seed])

  const hold = (dir: string) => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); if (!frozen) keys.current.add(dir) },
    onPointerUp: () => keys.current.delete(dir), onPointerLeave: () => keys.current.delete(dir), onPointerCancel: () => keys.current.delete(dir),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  })
  const done = (i: Item) => i.id === 'door' || i.id === 'diary' || i.id === 'final' ? false : solved.has(i.id as PuzzleId)
  const pad = 'grid h-14 w-14 touch-none select-none place-items-center rounded-2xl bg-snow text-white shadow-md active:scale-95 active:bg-pink/20'
  const obj = usable.find(i => i.id === objective)
  // Camera: zoom in and follow Pip, clamped to the room. While the room title shows, pull back to the whole room.
  const Z = banner ? 1 : ZOOM
  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi)
  const cam = { z: Z, x: clamp(pos[0] / W * Z - .5, 0, Z - 1), y: clamp((pos[1] - 8) / H * Z - .5, 0, Z - 1) }
  // Screen position (0–1) of a world point, so the HUD can step aside when it would cover Pip or the object in use.
  const toScreen = (x: number, y: number) => ({ x: x / W * Z - cam.x, y: y / H * Z - cam.y })
  const hot = [toScreen(pos[0], pos[1] - 12), ...(near ? [toScreen(near.x + near.w / 2, near.y + near.h / 2)] : []), ...(obj ? [toScreen(obj.x + obj.w / 2, obj.y + obj.h / 2)] : [])]
  const coversLeft = hot.some(h => h.x < .4 && h.y < .3), coversRight = hot.some(h => h.x > .6 && h.y < .22)
  // Objective outside the view → an arrow on the screen edge pointing at it.
  const edge = (() => {
    if (!obj || Z === 1) return null
    const sx = (obj.x + obj.w / 2) / W * Z - cam.x, sy = (obj.y + obj.h / 2) / H * Z - cam.y
    if (sx > .04 && sx < .96 && sy > .06 && sy < .94) return null
    return { x: clamp(sx, .05, .95), y: clamp(sy, .2, .9), a: Math.atan2(sy - .5, (sx - .5) * 1.6) }
  })()
  // Draw order: lower on screen = in front. Something sitting on furniture shares that furniture's depth (+1).
  const depth = (i: Item) => {
    if (i.kind !== 'gadget') return Math.round(i.y + i.h) + 10
    const host = map.items.find(f => f.solid && !f.wall && i.x + i.w > f.x && i.x < f.x + f.w && i.y + i.h >= f.y && i.y + i.h <= f.y + f.h + 2)
    return Math.round(host ? host.y + host.h : i.y + i.h) + 11
  }
  // prompt stays inside the frame: clamp sideways, and drop below Pip near the top wall
  const btn = 'pointer-events-auto grid h-[4.2cqw] min-h-[28px] place-items-center rounded-full bg-snow/90 px-[1.4cqw] text-[max(1.5cqw,11px)] font-extrabold shadow-md backdrop-blur hover:bg-snow'

  return (
    // Sized so the room plus its controls fit in one screen, then scrolled into view on each room.
    <div ref={frame} className="mx-auto" style={{ width: 'min(100%, calc((100dvh - 150px) * 1.6))' }}>
      <div className="relative aspect-[16/10] w-full touch-none select-none overflow-hidden rounded-3xl border-4 border-snow shadow-xl [container-type:inline-size]" role="application" aria-label={`${roomName}. Use W A S D or the arrow keys to move, and E to interact.`}>
        {/* camera: the world is drawn at zoom Z and slides to keep Pip centred (a full-room overview while the room title shows) */}
        <div className="absolute inset-0 origin-top-left will-change-transform" style={{ transform: `translate(${-cam.x * 100}%, ${-cam.y * 100}%) scale(${cam.z})`, transition: banner ? 'transform .9s cubic-bezier(.2,.7,.2,1)' : 'transform .25s ease-out' }}>
        {/* floor, back wall (wallpaper, crown moulding, baseboard), side walls */}
        <div className="absolute inset-0" style={{ background: map.floor }} />
        <div className="absolute inset-x-0 top-0 h-[16%]" style={{ background: map.wall }}>
          <div className="absolute inset-x-0 top-0 h-[7%] bg-[#fff]/70" />
          <div className="absolute inset-x-0 bottom-0 h-[10%] bg-[#FFFDF9] shadow-[0_2px_0_rgba(0,0,0,.08)]" />
        </div>
        <div aria-hidden className="absolute inset-x-0 top-[16%] h-[7%] bg-gradient-to-b from-[#3A2A5C]/20 to-transparent" />
        {/* side walls seen at an angle: a strip of the same wallpaper, shaded, with a skirting board */}
        {(['left', 'right'] as const).map(sd => <div key={sd} aria-hidden className="absolute bottom-0 top-[16%] w-[2.6%]" style={{ [sd]: 0, background: map.wall, clipPath: sd === 'left' ? 'polygon(0 0,100% 4%,100% 100%,0 100%)' : 'polygon(0 4%,100% 0,100% 100%,0 100%)' }}>
          <div className="absolute inset-0" style={{ background: `linear-gradient(${sd === 'left' ? 90 : 270}deg,rgba(58,42,92,.32),rgba(58,42,92,.12))` }} />
          <div className={`absolute inset-y-0 w-[22%] bg-[#FFFDF9]/90 ${sd === 'left' ? 'right-0' : 'left-0'}`} />
        </div>)}
        {map.items.map((i, n) => {
          const isUse = !!i.id, ok = done(i), locked = i.id === 'door' && !roomDone
          const Tag = isUse ? 'button' : 'div'
          return <Tag key={n} tabIndex={isUse ? -1 : undefined} onClick={isUse ? () => { if (near === i) use(i); else setNudge(`Walk closer to the ${i.label?.toLowerCase()}`) } : undefined}
            className={`absolute ${isUse ? 'cursor-pointer' : 'pointer-events-none'} transition-[filter] ${near === i ? 'brightness-110 drop-shadow-[0_0_7px_rgba(240,107,176,.95)]' : ''}`}
            style={{ left: pct(i.x, W), top: pct(i.y, H), width: pct(i.w, W), height: pct(i.h, H), zIndex: i.under ? 1 : i.wall ? 2 : depth(i) }}>
            <Look kind={i.kind} prop={i.prop} mirrorClear={mirrorClear} locked={locked} />
            {ok && <span className="absolute -right-1 -top-1 z-10 grid h-[2.2cqw] min-h-[16px] w-[2.2cqw] min-w-[16px] place-items-center rounded-full bg-emerald-400 text-snow shadow"><Check aria-hidden className="h-3/4 w-3/4" strokeWidth={3} /></span>}
            {isUse && !ok && i.id !== objective && i.id !== 'door' && <span aria-hidden className="absolute -right-[6%] -top-[6%] z-10 h-[1.4cqw] w-[1.4cqw] animate-glow rounded-full bg-[#fff] shadow-[0_0_8px_3px_rgba(255,215,240,.9)]" />}
          </Tag>
        })}
        {/* sparks: glowing collectibles */}
        {sparks.map(sp => <div key={sp.id} aria-hidden className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pct(sp.x, W), top: pct(sp.y, H), zIndex: Math.round(sp.y) + 9, width: '3.6%' }}>
          <div className="animate-float"><svg viewBox="0 0 24 24" className="w-full overflow-visible drop-shadow-[0_0_6px_rgba(255,201,77,.95)]"><circle cx="12" cy="12" r="11" fill="#FFF3B0" opacity=".45" className="animate-glow" /><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z" fill="#FFC94D" stroke="#fff" strokeWidth="1.2" /></svg></div>
        </div>)}
        {/* Pip */}
        <div className="pointer-events-none absolute w-[9%] -translate-x-1/2 -translate-y-[88%] transition-none" style={{ left: pct(pos[0], W), top: pct(pos[1], H), zIndex: Math.round(pos[1]) + 10 }}>
          <div aria-hidden className="absolute bottom-[1%] left-1/2 h-[11%] w-[72%] -translate-x-1/2 rounded-[50%] bg-[#3A2A5C]/30 blur-[2px]" />
          {/* facing (mirror) and the walking bounce live on separate layers, so the bounce never undoes the facing */}
          <div style={{ transform: `scaleX(${face})` }}><div style={{ animation: moving ? 'bob .32s ease-in-out infinite' : undefined }}>
            <Mascot mood={dialogue ? 'happy' : near ? 'think' : 'happy'} size={60} still={moving} className="h-auto w-full" />
          </div></div>
        </div>
        {/* objective marker */}
        {obj && !dialogue && near !== obj && <div aria-hidden className="pointer-events-none absolute z-[195] -translate-x-1/2" style={{ left: pct(obj.x + obj.w / 2, W), top: obj.wall ? `calc(${pct(obj.y + obj.h, H)} - 1%)` : `calc(${pct(obj.y, H)} - 4%)`, width: '2.1%' }}>
          <svg viewBox="0 0 20 22" className="w-full animate-bounce drop-shadow-[0_2px_3px_rgba(0,0,0,.3)]"><path d="M3 4h14l-7 14Z" fill="#F06BB0" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" /></svg></div>}
        {/* footstep dust */}
        {puffs.map(f => <span key={f.k} aria-hidden className="pointer-events-none absolute h-[1.2%] w-[1.1%] rounded-full bg-[#fff]/80" style={{ left: pct(f.x, W), top: pct(f.y, H), zIndex: Math.round(f.y) + 9, animation: 'puff .6s ease-out forwards' }} />)}
        {/* interaction label: pinned above the object it belongs to (wall things: beside it), so it never jumps or covers it */}
        {near && !frozen && (() => {
          const side = near.wall ? (near.x + near.w + 30 < W ? 'right' : 'left') : null
          const style = side === 'right' ? { left: `calc(${pct(near.x + near.w, W)} + 0.6%)`, top: pct(near.y + near.h / 2, H), transform: 'translateY(-50%)' }
            : side === 'left' ? { left: `calc(${pct(near.x, W)} - 0.6%)`, top: pct(near.y + near.h / 2, H), transform: 'translate(-100%, -50%)' }
            : near.x + near.w / 2 > W - 18 ? { left: pct(near.x + near.w - .5, W), top: pct(near.y, H), transform: 'translate(-100%, calc(-100% - 0.5cqw))' }
            : { left: pct(Math.max(near.x + near.w / 2, 18), W), top: pct(near.y, H), transform: 'translate(-50%, calc(-100% - 0.5cqw))' }
          return <div key={near.id} className="pointer-events-none absolute z-[230]" style={style}>
            <div className="flex animate-pop flex-col items-center">
              <div className="flex items-center gap-[0.5cqw] whitespace-nowrap rounded-lg bg-snow py-[0.35cqw] pl-[0.35cqw] pr-[0.8cqw] text-[max(0.95cqw,8px)] font-bold text-ink shadow-[0_3px_10px_rgba(58,42,92,.35)] ring-[1.5px] ring-pink/60">
                <kbd className="grid h-[1.7cqw] min-h-[12px] w-[1.7cqw] min-w-[12px] place-items-center rounded bg-pink font-extrabold text-snow shadow-[0_1.5px_0_#c94f8f]">E</kbd>{VERB[near.id!]}</div>
              {!side && <div className="h-0 w-0 border-x-[0.6cqw] border-t-[0.6cqw] border-x-transparent border-t-snow" />}
            </div>
          </div>
        })()}
        </div>
        {/* lighting: a soft vignette */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[180]" style={{ background: 'radial-gradient(ellipse at 50% 40%,rgba(255,240,220,.12),transparent 55%,rgba(58,42,92,.22) 100%)' }} />

        {/* HUD */}
        <div className="pointer-events-none absolute inset-x-[1.5%] top-[2%] z-[220] flex items-start justify-between gap-2">
          <div onMouseEnter={() => setListOpen(true)} onMouseLeave={() => setListOpen(false)}
            className={`pointer-events-auto min-w-[150px] max-w-[34%] rounded-2xl bg-ink/85 px-[1.2cqw] py-[0.8cqw] text-snow shadow-lg backdrop-blur transition-opacity duration-300 ${coversLeft && !listOpen ? 'pointer-events-none opacity-25' : 'opacity-100'}`}>
            <div className="flex items-center justify-between gap-[1cqw]">
              <p className="truncate text-[max(1cqw,9px)] font-extrabold uppercase tracking-widest text-pink">{roomTitle}</p>
              <span className="flex shrink-0 gap-[0.3cqw]">{steps.map((st, k) => <span key={k} className={`h-[0.8cqw] min-h-[6px] w-[0.8cqw] min-w-[6px] rounded-full ${st.state === 'done' ? 'bg-emerald-400' : st.state === 'now' ? 'bg-pink' : 'bg-snow/25'}`} />)}</span>
            </div>
            {listOpen
              ? <ol className="mt-[0.6cqw] space-y-[0.5cqw]">{steps.map((st, k) => <li key={k} className={`flex items-center gap-[0.8cqw] text-[max(1.35cqw,11px)] leading-tight ${st.state === 'now' ? 'font-extrabold text-snow' : st.state === 'done' ? 'text-snow/55 line-through' : 'text-snow/55'}`}>
                <span className={`grid h-[1.8cqw] min-h-[13px] w-[1.8cqw] min-w-[13px] shrink-0 place-items-center rounded-full ${st.state === 'done' ? 'bg-emerald-400' : st.state === 'now' ? 'bg-pink ring-[3px] ring-pink/30' : 'border-2 border-snow/30'}`}>{st.state === 'done' && <Check aria-hidden className="h-3/4 w-3/4 text-snow" strokeWidth={3.5} />}</span>{st.text}</li>)}</ol>
              : <p className="mt-[0.3cqw] flex items-center gap-[0.7cqw] text-[max(1.35cqw,11px)] font-extrabold"><span className="h-[1.2cqw] min-h-[9px] w-[1.2cqw] min-w-[9px] shrink-0 rounded-full bg-pink ring-[3px] ring-pink/30" />{steps.find(x => x.state === 'now')?.text}</p>}
          </div>
          <div className={`ml-auto flex items-center gap-[0.8cqw] transition-opacity duration-300 ${coversRight ? 'opacity-25' : 'opacity-100'}`}>
            {clues.length > 0 && <div className="rounded-2xl bg-ink/85 px-[1cqw] py-[0.6cqw] text-snow shadow-lg" aria-label="Clue cards">
              <p className="text-center text-[max(0.95cqw,8px)] font-extrabold uppercase tracking-widest text-pink">Clues</p>
              <div className="mt-[0.3cqw] flex gap-[0.5cqw]">{clues.map((c, k) => <div key={k} className={`flex w-[5.2cqw] min-w-[38px] flex-col items-center rounded-lg py-[0.3cqw] ${c.digit ? `bg-pink ${rewardOn?.name === c.name ? 'animate-pop ring-4 ring-sun' : ''}` : 'border border-dashed border-snow/30'}`}>
                <span className="text-[max(1.9cqw,13px)] font-extrabold leading-none">{c.digit ?? '?'}</span><span className="text-[max(0.85cqw,7px)] font-bold opacity-80">{c.name}</span></div>)}</div></div>}
            <button onClick={onJournal} className={btn} aria-label={`Journal: ${collected.size} of ${ALL_SPARKS.length} sparks`}><span className="flex items-center gap-1"><Sparkles aria-hidden className="h-[1.9cqw] min-h-[13px] w-[1.9cqw] min-w-[13px] text-sun" />{collected.size}/{ALL_SPARKS.length}</span></button>
            <button onClick={onToggleSound} className={btn} aria-label={sound ? 'Mute sound' : 'Turn sound on'}>{sound ? <Volume2 aria-hidden className="h-[1.9cqw] min-h-[13px] w-[1.9cqw] min-w-[13px]" /> : <VolumeX aria-hidden className="h-[1.9cqw] min-h-[13px] w-[1.9cqw] min-w-[13px]" />}</button>
          </div>
        </div>

        {edge && !dialogue && !banner && <div aria-hidden className="pointer-events-none absolute z-[215] -translate-x-1/2 -translate-y-1/2" style={{ left: `${edge.x * 100}%`, top: `${edge.y * 100}%`, width: '4%' }}>
          <svg viewBox="0 0 24 24" className="w-full animate-pulse drop-shadow-[0_2px_4px_rgba(0,0,0,.35)]" style={{ transform: `rotate(${edge.a}rad)` }}><circle cx="12" cy="12" r="11" fill="#F06BB0" stroke="#fff" strokeWidth="2" /><path d="M9 7l6 5-6 5" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>}
        {rewardOn && <div className="absolute inset-0 z-[270] grid cursor-pointer place-items-center bg-ink/25" onClick={() => setRewardOn(null)} role="status">
          <div className="animate-pop rounded-3xl border-4 border-pink bg-snow px-[4cqw] py-[2cqw] text-center shadow-2xl">
            <p className="text-[max(1.2cqw,10px)] font-extrabold uppercase tracking-widest text-pink">Clue card found!</p>
            <p className="h-display text-[max(8cqw,48px)] leading-none">{rewardOn.digit}</p>
            <p className="mt-[0.6cqw] text-[max(1.4cqw,11px)] font-bold text-slate-300">{rewardOn.name} clue · saved under CLUES ↗</p></div></div>}
        {stage === 0 && !walked && !dialogue && !banner && !paused && <div className="pointer-events-none absolute inset-x-0 bottom-[5%] z-[225] flex justify-center"><p className="animate-pop rounded-full bg-ink/85 px-[2cqw] py-[0.8cqw] text-[max(1.5cqw,12px)] font-bold text-snow shadow-xl">Walk with <kbd className="rounded bg-snow/20 px-1">W A S D</kbd> or arrows · follow the pink arrow</p></div>}
        {tip && !dialogue && <div role="status" className="absolute inset-x-[12%] top-[16%] z-[240] flex animate-pop items-center gap-[1cqw] rounded-2xl border-2 border-sun/70 bg-snow px-[1.6cqw] py-[1cqw] shadow-xl">
          <Sparkles aria-hidden className="h-[2.6cqw] min-h-[16px] w-[2.6cqw] min-w-[16px] shrink-0 text-sun" />
          <span className="text-[max(1.6cqw,11px)] leading-snug"><b className="text-amber-200">Spark found! </b>{tip}</span></div>}

        {/* dialogue */}
        {dialogue && <button onClick={advance} className="absolute inset-x-[2%] bottom-[3%] z-[260] flex animate-fadeUp items-end gap-[1.6cqw] text-left" aria-live="polite">
          {dialogue.who !== 'narrator' && <span className="aspect-square w-[13%] shrink-0 overflow-hidden rounded-full border-4 shadow-xl" style={{ borderColor: COLOR[dialogue.who] }}><Portrait who={dialogue.who} /></span>}
          <span className={`relative min-h-[14cqw] flex-1 rounded-3xl border-4 bg-snow/95 px-[2cqw] py-[1.4cqw] shadow-2xl ${dialogue.who === 'narrator' ? 'border-ink/40' : ''}`} style={dialogue.who === 'narrator' ? undefined : { borderColor: COLOR[dialogue.who] }}>
            {NAME[dialogue.who] && <span className="absolute -top-[1.8cqw] left-[1.6cqw] rounded-full px-[1.2cqw] py-[0.3cqw] text-[max(1.4cqw,11px)] font-extrabold text-snow" style={{ background: COLOR[dialogue.who] }}>{NAME[dialogue.who]}</span>}
            <span className={`block text-[max(2cqw,13px)] font-semibold leading-snug ${dialogue.who === 'narrator' ? 'italic text-slate-300' : ''}`}>{dialogue.text.slice(0, shown)}</span>
            {/* big, obvious "continue" so players know the dialogue (not a bug) is why Pip can't move */}
            <span className="mt-[1cqw] flex items-center justify-end gap-[1cqw]">
              <span className={`inline-flex items-center gap-[0.7cqw] rounded-full bg-pink py-[0.6cqw] pl-[0.6cqw] pr-[1.4cqw] text-[max(1.6cqw,13px)] font-extrabold text-snow shadow-[0_3px_0_#c94f8f] transition ${shown < dialogue.text.length ? 'opacity-50' : 'animate-pulse'}`}>
                <kbd className="grid h-[2.6cqw] min-h-[20px] w-[2.6cqw] min-w-[20px] place-items-center rounded-md bg-snow font-extrabold text-pink">E</kbd>
                {shown < dialogue.text.length ? 'Skip' : 'Continue'} ▸</span>
            </span>
          </span>
        </button>}

        {banner && <div className="pointer-events-none absolute inset-0 z-[300] grid place-items-center bg-ink/40 backdrop-blur-[2px]"><p className="animate-pop rounded-3xl bg-snow px-6 py-3 text-center font-display text-xl font-bold shadow-xl sm:text-3xl"><span className="block text-xs font-extrabold uppercase tracking-widest text-pink sm:text-sm">Room {stage + 1} of 4</span>{roomName}</p></div>}
        {nudge && <p className="absolute inset-x-0 bottom-3 z-[300] mx-auto w-fit animate-pop rounded-full bg-snow px-3 py-1.5 text-xs font-bold shadow">{nudge}</p>}
      </div>

      {/* controls */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="grid grid-cols-3 gap-1.5 md:hidden" aria-label="Movement pad">
          <span /><button aria-label="Move up" className={pad} {...hold('up')}><ArrowUp aria-hidden /></button><span />
          <button aria-label="Move left" className={pad} {...hold('left')}><ArrowLeft aria-hidden /></button>
          <button aria-label="Move down" className={pad} {...hold('down')}><ArrowDown aria-hidden /></button>
          <button aria-label="Move right" className={pad} {...hold('right')}><ArrowRight aria-hidden /></button>
        </div>
        <p className="hidden text-sm text-slate-400 md:block"><kbd className="rounded-md border border-white/15 bg-snow px-1.5 font-bold">W A S D</kbd> or arrow keys to walk · <kbd className="rounded-md border border-white/15 bg-snow px-1.5 font-bold">E</kbd> to interact · collect the glowing sparks</p>
        <button disabled={!near && !dialogue} onClick={() => dialogue ? advance() : use(near)} className="btn-pink !min-h-[64px] !px-6 md:!min-h-[44px]"><Hand aria-hidden size={18} /> {dialogue ? 'Continue' : near ? VERB[near.id!] : 'Walk to something'}</button>
      </div>
    </div>
  )
}
