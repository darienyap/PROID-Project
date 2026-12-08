import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Download, Share2, X } from 'lucide-react'
import { ACTIONS, type ActionId } from '../data/actions'
import { CHAPTERS, ORDER } from '../data/chapters'
import { QUESTIONS, DAILY_POOL } from '../data/shieldionAnswerBank'
import { useProgress, type Progress } from '../hooks/useProgress'
import Mascot from '../components/Mascot'

/**
 * "Your Digital Survival Wrapped": a short, story-style recap after all four missions.
 * Built only from numbers already on this device. Never shows anything the player typed, and never implies they experienced harm.
 * Sharing is optional: download an image, or use the phone's share sheet. No account.
 */
const ARCHETYPE: Record<ActionId | 'all', { title: string; emoji: string; line: string }> = {
  boundaries: { title: 'The Boundary Boss', emoji: '🛡️', line: 'You spot pressure fast and you\'re not afraid to say no.' },
  think: { title: 'The Red Flag Detector', emoji: '🚩', line: 'You think one step further than most people.' },
  report: { title: 'The Receipts Collector', emoji: '🧾', line: 'You know where to report and how to keep proof safe.' },
  support: { title: 'The Safe Person', emoji: '💗', line: 'People can come to you without being judged.' },
  all: { title: 'The Digital Defender', emoji: '🦸', line: 'Balanced across all four skills. Your shield is complete.' },
}
/** 0–1 per skill, from data the games already keep. */
function skillScores(p: Progress): Record<ActionId, number> {
  return {
    boundaries: Math.max(p.spotit.best / 4, .6),
    think: Math.min(p.best.shieldion / 300, 1),
    report: Math.max(p.optional.cases.length / 4, p.optional.scanner ? .5 : 0, .5),
    support: p.daily.days ? Math.max(p.daily.good / p.daily.days, .6) : .6,
  }
}
const ALL_Q = [...QUESTIONS, ...DAILY_POOL]

export default function Wrapped() {
  const { p, allDone } = useProgress()
  const [i, setI] = useState(0)
  const [busy, setBusy] = useState(false)
  const scores = skillScores(p)
  const ranked = (Object.keys(scores) as ActionId[]).sort((a, b) => scores[b] - scores[a])
  const balanced = Object.values(scores).every(v => v >= .75)
  const arch = ARCHETYPE[balanced ? 'all' : ranked[0]]
  const top = ACTIONS.find(a => a.id === ranked[0])!
  const lessonKey = p.lessons[p.lessons.length - 1]
  const lesson = lessonKey && (() => { const [qid, cid] = lessonKey.split(':'); return ALL_Q.find(q => q.id === qid)?.concepts.find(c => c.id === cid) })()
  const SLIDES = 6
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') setI(n => Math.min(n + 1, SLIDES - 1)); if (e.key === 'ArrowLeft') setI(n => Math.max(n - 1, 0)) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])
  if (!allDone) return <Navigate to="/dashboard" replace />

  const share = async (mode: 'download' | 'share') => {
    setBusy(true)
    try {
      const blob = await drawCard(arch, p)
      const file = new File([blob], 'digital-survival-wrapped.png', { type: 'image/png' })
      if (mode === 'share' && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'My Digital Survival Wrapped', text: `I'm ${arch.title} ${arch.emoji} What's yours?` })
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }
    } catch { /* user cancelled the share sheet */ }
    setBusy(false)
  }

  const slide = [
    <div key="0" className="flex h-full flex-col items-center justify-center text-center">
      <Mascot mood="cheer" size={120} />
      <p className="eyebrow mt-4 text-snow/80">Digital Harm Shield</p>
      <h1 className="h-display mt-2 text-5xl leading-none text-snow">Your Digital Survival Wrapped</h1>
      <p className="mt-4 text-lg text-snow/90">Four missions. Here's what you're taking with you.</p>
    </div>,
    <div key="1" className="flex h-full flex-col justify-center">
      <p className="eyebrow text-snow/80">Your four shield skills</p>
      <ul className="mt-4 space-y-3">{ACTIONS.map((a, n) => <li key={a.id} className="animate-fadeUp rounded-2xl bg-snow/90 p-3" style={{ animationDelay: `${n * 150}ms` }}>
        <div className="flex items-center justify-between gap-2"><p className="font-display text-lg font-bold">{a.badge}</p><span className="text-xs font-bold" style={{ color: a.hex }}>{a.short}</span></div>
        <div className="mt-1.5 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full transition-all duration-1000" style={{ width: `${Math.round(scores[a.id] * 100)}%`, background: a.hex }} /></div></li>)}</ul>
    </div>,
    <div key="b" className="flex h-full flex-col justify-center text-snow">
      <p className="eyebrow text-snow/80">The barriers you beat</p>
      <ul className="mt-4 space-y-2.5">{ORDER.map((x, n) => <li key={x} className="animate-fadeUp rounded-2xl bg-snow/90 p-3 text-ink" style={{ animationDelay: `${n * 150}ms` }}>
        <p className="text-xs font-extrabold uppercase tracking-widest text-pink">{CHAPTERS[x].goal}</p>
        <p className="text-sm font-bold line-through decoration-coral/70">{CHAPTERS[x].barrier}</p>
        <p className="mt-0.5 text-xs">{CHAPTERS[x].now}{p.finale?.[x] ? ' ✓ First try in the finale.' : ''}</p></li>)}</ul>
    </div>,
    <div key="2" className="flex h-full flex-col items-center justify-center text-center text-snow">
      <p className="eyebrow text-snow/80">Your strongest skill</p>
      <p className="mt-6 text-7xl">{ARCHETYPE[top.id].emoji}</p>
      <h2 className="h-display mt-3 text-4xl">{top.short}</h2>
      <p className="mt-3 text-lg text-snow/90">"{top.takeaway}"</p>
    </div>,
    <div key="3" className="flex h-full flex-col items-center justify-center text-center text-snow">
      <p className="eyebrow text-snow/80">{lesson ? 'Something you discovered' : 'Something worth remembering'}</p>
      <p className="mt-6 text-6xl">💡</p>
      <h2 className="h-display mt-3 text-3xl leading-tight">{lesson ? lesson.label : 'Reporting is step one, not the end.'}</h2>
      <p className="mt-3 text-snow/90">{lesson ? 'You marked this as new to you in SHIELDION. Most people miss it too.' : 'If a platform report doesn\'t work, there are more routes, and support is always an option.'}</p>
    </div>,
    <div key="4" className="flex h-full flex-col items-center justify-center text-center text-snow">
      <p className="eyebrow text-snow/80">Your title</p>
      <p className="mt-4 text-7xl">{arch.emoji}</p>
      <h2 className="h-display mt-2 text-4xl leading-tight">{arch.title}</h2>
      <p className="mt-2 text-lg text-snow/90">{arch.line}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button className="btn bg-snow text-ink" disabled={busy} onClick={() => share('share')}><Share2 aria-hidden size={16} /> Share</button>
        <button className="btn border-2 border-snow/70 text-snow" disabled={busy} onClick={() => share('download')}><Download aria-hidden size={16} /> Save image</button>
      </div>
      <p className="mt-3 text-xs text-snow/80">Optional. The image shows your title and badges only, nothing you typed.</p>
      <p className="mt-4 rounded-2xl bg-snow/20 p-3 text-sm">👯 Challenge a friend: send them the site and see if they get a different title.</p>
    </div>,
  ]
  const BG = ['from-pink via-violet to-teal', 'from-violet to-pink', 'from-coral via-pink to-violet', 'from-teal to-violet', 'from-coral to-pink', 'from-violet via-pink to-sun']
  return (
    <div className="mx-auto px-4 py-6" style={{ width: 'min(100%, 28rem, calc((100dvh - 120px) * 9 / 16 + 2rem))' }}>
      <div className={`relative aspect-[9/16] w-full overflow-hidden rounded-[2rem] bg-gradient-to-br ${BG[i]} p-6 shadow-2xl transition-colors`}>
        <div className="absolute inset-x-4 top-3 flex gap-1" aria-hidden>{Array.from({ length: SLIDES }, (_, n) => <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-snow/30"><span className={`block h-full bg-snow transition-all duration-500 ${n <= i ? 'w-full' : 'w-0'}`} /></span>)}</div>
        <Link to="/dashboard" aria-label="Close Wrapped" className="absolute right-4 top-6 z-10 grid h-8 w-8 place-items-center rounded-full bg-snow/20 text-snow"><X aria-hidden size={16} /></Link>
        <div key={i} className="h-full animate-fadeUp pt-6" aria-live="polite">{slide[i]}</div>
        {/* tap zones, story-style */}
        {i > 0 && <button aria-label="Previous" onClick={() => setI(i - 1)} className="absolute bottom-4 left-4 grid h-10 w-10 place-items-center rounded-full bg-snow/25 text-snow"><ChevronLeft aria-hidden /></button>}
        {i < SLIDES - 1 && <button aria-label="Next" onClick={() => setI(i + 1)} className="absolute bottom-4 right-4 grid h-10 w-10 animate-glow place-items-center rounded-full bg-snow text-ink"><ChevronRight aria-hidden /></button>}
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">Made from progress saved on this device only. Nothing is uploaded.</p>
    </div>
  )
}

/** Draws a 1080×1920 Instagram-story card. */
async function drawCard(arch: { title: string; emoji: string; line: string }, p: Progress): Promise<Blob> {
  await document.fonts?.ready
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920
  const g = c.getContext('2d')!
  const bg = g.createLinearGradient(0, 0, 1080, 1920); bg.addColorStop(0, '#F06BB0'); bg.addColorStop(.55, '#8B5CF6'); bg.addColorStop(1, '#12B3A4')
  g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920)
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(900, 260, 320, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(120, 1700, 280, 0, Math.PI * 2); g.fill()
  g.textAlign = 'center'; g.fillStyle = '#fff'
  g.font = '700 44px Nunito, sans-serif'; g.fillText('MY DIGITAL SURVIVAL WRAPPED', 540, 220)
  g.font = '260px serif'; g.fillText(arch.emoji, 540, 640)
  g.font = '700 104px Fredoka, sans-serif'; wrap(g, arch.title, 540, 820, 960, 112)
  g.font = '600 46px Nunito, sans-serif'; wrap(g, arch.line, 540, 1060, 900, 60)
  // badges
  const earned = ACTIONS.filter(a => p.badges.includes(a.badge))
  earned.forEach((a, n) => { const y = 1230 + n * 110
    g.fillStyle = 'rgba(255,255,255,.92)'; round(g, 190, y, 700, 86, 43); g.fill()
    g.fillStyle = a.hex; g.beginPath(); g.arc(250, y + 43, 22, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#2E1F4F'; g.textAlign = 'left'; g.font = '700 42px Fredoka, sans-serif'; g.fillText(a.badge, 300, y + 58); g.textAlign = 'center' })
  g.fillStyle = '#fff'; g.font = '700 40px Nunito, sans-serif'; g.fillText('What\'s your title? 👀', 540, 1740)
  g.font = '600 32px Nunito, sans-serif'; g.fillText('Digital Harm Shield', 540, 1800)
  return new Promise(r => c.toBlob(b => r(b!), 'image/png'))
}
function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(' '); let line = '', yy = y
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > max && line) { g.fillText(line, x, yy); line = w; yy += lh } else line = t }
  g.fillText(line, x, yy)
}
function round(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath()
}
