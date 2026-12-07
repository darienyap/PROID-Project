import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import SupportShortcut from './components/SupportShortcut'
import { useProgress } from './hooks/useProgress'
import Home from './pages/Home'
import FourSafetyActions from './pages/FourSafetyActions'
import SocialSimulator from './games/socialSimulator'
import Shieldion from './games/shieldion'
import SafetyGuard from './games/safetyGuard'
import SafetyRoom from './games/safetyRoom'
import Dashboard from './pages/Dashboard'
import Resources from './pages/Resources'
import JourneyComplete from './pages/JourneyComplete'
import NotFound from './pages/NotFound'
import Wrapped from './pages/Wrapped'
import Finale from './pages/Finale'

export default function App() {
  const { pathname } = useLocation()
  const { toast } = useProgress()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      <Navbar />
      <main id="main" className="min-h-[70vh]">
        {/* Keyed by path so the fade-up replays on every page change */}
        {/* fill-mode "backwards": once the fade ends the wrapper keeps no transform, so fixed pop-ups inside pages stay pinned to the screen */}
        <div key={pathname} className="animate-fadeUp [animation-fill-mode:backwards]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/actions" element={<FourSafetyActions />} />
          <Route path="/simulator" element={<SocialSimulator />} />
          <Route path="/shieldion" element={<Shieldion />} />
          <Route path="/safety-guard" element={<SafetyGuard />} />
          <Route path="/safety-room" element={<SafetyRoom />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/support" element={<Resources />} />
          <Route path="/journey-complete" element={<JourneyComplete />} />
          <Route path="/wrapped" element={<Wrapped />} />
          <Route path="/finale" element={<Finale />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </div>
      </main>
      <Footer />
      <SupportShortcut />
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4">
        {toast && <div className="animate-pop rounded-xl bg-snow px-4 py-3 text-sm font-bold text-ink shadow-2xl">{toast}</div>}
      </div>
    </>
  )
}
