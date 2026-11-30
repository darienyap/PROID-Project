import { Link } from 'react-router-dom'
export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-black/20 px-4 py-10 text-sm text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
        <div><p className="font-display text-lg font-bold text-white">Digital Harm Shield</p><p>Recognise. Respond. Report. Support.</p><p className="mt-2 text-xs">Four actions. Four experiences. One stronger digital shield.</p></div>
        <div className="space-y-1"><p className="font-bold text-white">Please note</p>
          <p>This is an educational prototype. All people, accounts and incidents are fictional and non-explicit. It does not submit reports, scan real messages, provide counselling or replace professional advice. The Safety Guard assistant is rule-based, not a real AI.</p></div>
        <div className="space-y-1"><p className="font-bold text-white">Need help now?</p>
          <p>In immediate danger, call <b>999</b>. Under 18 and worried? Tell a trusted adult, a school counsellor or the services on the <Link className="underline" to="/support">Get Support</Link> page.</p>
          <p className="text-xs">Project ID prototype aligned to IMDA's four online safety actions. Research figures are attributed on the Home page.</p></div>
      </div>
    </footer>
  )
}
