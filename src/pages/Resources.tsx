import { ExternalLink, Phone, Info } from 'lucide-react'
import { RESOURCES, DIFFS } from '../data/safetyResources'
import { PipSays } from '../components/Mascot'
export default function Resources() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow text-coral">Get support</p>
      <h1 className="h-display mt-1 text-4xl sm:text-5xl">NEED SUPPORT? YOU'RE NOT ALONE.</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-300">What happened is not your fault. You can reach out at your own pace. Support is open to you whether or not you have played anything here.</p>
      <PipSays mood="happy" size={64} className="mt-5">Take a breath. Reaching out is brave, and <b className="text-pink">you deserve support</b>. 💗</PipSays>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-coral/60 bg-coral/10 p-5"><p className="flex items-center gap-2 font-display text-xl font-bold text-coral"><Phone aria-hidden size={20} /> In immediate danger?</p>
          <p className="mt-1 text-slate-200">Call <b>999</b> (police). If someone is threatening you, you do not have to deal with it alone or comply with their demands.</p></div>
        <div className="rounded-2xl border border-pink/60 bg-pink/10 p-5"><p className="flex items-center gap-2 font-display text-xl font-bold text-pink"><Info aria-hidden size={20} /> Under 18?</p>
          <p className="mt-1 text-slate-200">Tell a trusted adult such as a parent or guardian, teacher or school counsellor. They can help you report and get support. Sexual images of someone under 18 are treated very seriously, and you are not in trouble for asking for help.</p></div>
      </div>
      <h2 className="h-display mt-10 text-2xl">Singapore services</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {RESOURCES.map(r => (
          <article key={r.id} className="glass p-5" style={{ borderTop: `4px solid ${r.color}` }}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: r.color }}>{r.kind}</p>
            <h3 className="font-display text-xl font-semibold">{r.name}</h3>
            <p className="mt-1 text-sm text-slate-200">{r.blurb}</p>
            <p className="mt-2 rounded-lg bg-black/25 p-2.5 text-xs text-slate-300"><b>Good to know:</b> {r.note}</p>
            {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-3 text-sm">Visit official site <ExternalLink aria-hidden size={14} /><span className="sr-only"> (opens in new tab)</span></a>
              : <p className="mt-3 text-xs text-slate-400">Use the Report or Block option inside the app or site where it happened.</p>}
          </article>))}
      </div>
      <h2 className="h-display mt-10 text-2xl">What's the difference?</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DIFFS.map(d => <div key={d.t} className="glass p-4" style={{ borderLeft: `4px solid ${d.c}` }}><p className="font-bold">{d.t}</p><p className="mt-1 text-sm text-slate-300">{d.d}</p></div>)}
      </div>
      <p className="mt-8 rounded-xl bg-white/5 p-4 text-xs text-slate-400">This prototype does not submit reports, store incident information or provide counselling or legal advice. Procedures and eligibility change, so check each official site for current requirements. Information on the Online Safety Commission reflects its public guidance: some harms, such as intimate image abuse, can be reported directly, while others, such as online harassment, generally need a platform report first.</p>
    </div>
  )
}
