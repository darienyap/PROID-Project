import { Link } from 'react-router-dom'
import { Home, Gamepad2 } from 'lucide-react'
import Mascot from '../components/Mascot'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center">
      <Mascot mood="oops" size={140} />
      <p className="eyebrow mt-4 text-pink">404 · Page not found</p>
      <h1 className="h-display mt-2 text-4xl">Oops, Pip got lost!</h1>
      <p className="mt-2 text-slate-300">This page doesn't exist (or it wandered off). Let's get you back on track.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary"><Home aria-hidden size={16} /> Take me home</Link>
        <Link to="/actions" className="btn-ghost"><Gamepad2 aria-hidden size={16} /> Play a game</Link>
      </div>
    </div>
  )
}
