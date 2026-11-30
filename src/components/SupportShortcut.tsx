import { LifeBuoy } from 'lucide-react'
import { Link } from 'react-router-dom'
export default function SupportShortcut() {
  return (
    <Link to="/support" aria-label="Get support: Singapore reporting and support services"
      className="fixed bottom-4 right-4 z-40 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-3.5 py-3 text-sm sm:px-4 font-extrabold text-ink shadow-xl shadow-black/40 transition hover:scale-105">
      <LifeBuoy aria-hidden size={20} className="text-coral" /> <span className="hidden sm:inline">Get Support</span>
    </Link>
  )
}
