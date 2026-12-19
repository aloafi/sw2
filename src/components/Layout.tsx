import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { CheckCircle2, FlaskConical, HardDrive, Home, LifeBuoy, ListChecks, Map, Menu, PartyPopper, Trophy, Users, X } from 'lucide-react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useProgress } from '../store/progress'
import DbIcon from './DbIcon'
import Celebrate from './Celebrate'
import { STEPS, TASKS } from '../data/project'

const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/journey', label: 'Journey', icon: Map },
  { to: '/lab', label: 'Replication Lab', icon: FlaskConical, hot: true },
  { to: '/team', label: 'Team Roles', icon: Users },
  { to: '/progress', label: 'Progress', icon: ListChecks },
  { to: '/rubric', label: 'Grading', icon: Trophy },
  { to: '/help', label: 'Help & FAQ', icon: LifeBuoy },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const p = useProgress()
  const { percent } = p
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }) }, [loc.pathname])

  // Success feedback: watch the shared task state and react to newly completed tasks / steps / project.
  const [toast, setToast] = useState<{ id: number; text: string; big?: boolean } | null>(null)
  const [party, setParty] = useState(0)
  const prev = useRef(p.done)
  useEffect(() => {
    const before = prev.current
    prev.current = p.done
    const newly = TASKS.filter(t => p.done[t.id] && !before[t.id])
    if (newly.length !== 1) return // ignore loads and bulk resets
    const t = newly[0]
    const step = STEPS.find(s => s.id === t.step)!
    const wasStepDone = TASKS.filter(x => x.step === t.step).every(x => before[x.id])
    if (p.allDone) { setToast({ id: Date.now(), text: 'Project Completed! Every task is done.', big: true }); setParty(x => x + 1) }
    else if (p.stepDone(t.step) && !wasStepDone) { setToast({ id: Date.now(), text: `Step ${step.num} · ${step.title} complete!`, big: true }); setParty(x => x + 1) }
    else setToast({ id: Date.now(), text: `Done: ${t.label}` })
  }, [p.done, p])
  useEffect(() => {
    if (!toast) return
    const tm = setTimeout(() => setToast(null), toast.big ? 3200 : 2200)
    return () => clearTimeout(tm)
  }, [toast])

  const link = (n: (typeof NAV)[number], mobile = false) => (
    <NavLink
      key={n.to}
      to={n.to}
      end={n.end}
      className={({ isActive }) =>
        `flex items-center gap-2 rounded-xl px-3 py-2 font-display font-semibold transition ${mobile ? 'text-lg' : 'text-[15px]'} ${
          isActive ? 'bg-ink text-white' : n.hot ? 'bg-sun-soft hover:bg-sun' : 'hover:bg-violet-soft'
        }`
      }
    >
      <n.icon className="h-4.5 w-4.5" strokeWidth={2.5} />
      {n.label}
    </NavLink>
  )

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen overflow-x-clip">
      <Celebrate fire={party} />
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} role="status" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
            className={`fixed bottom-4 left-1/2 z-[60] flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-2xl border-[3px] border-ink px-4 py-2.5 font-display font-semibold shadow-[4px_4px_0_0_var(--color-ink)] ${toast.big ? 'bg-sun text-lg' : 'bg-mint'}`}>
            {toast.big ? <PartyPopper className="h-5 w-5 shrink-0" /> : <CheckCircle2 className="h-5 w-5 shrink-0" />}
            <span className="truncate">{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
          <NavLink to="/" className="flex items-center gap-2">
            <DbIcon role="leader" size={30} bounce={false} />
            <span className="font-display text-lg font-bold leading-none">Replicated<br className="sm:hidden" /> Grades Store</span>
          </NavLink>
          <nav className="ml-auto hidden items-center gap-1 lg:flex">{NAV.map(n => link(n))}</nav>
          <NavLink to="/progress" className="chip ml-auto bg-mint lg:ml-2" title="Project progress">
            {percent}% done
          </NavLink>
          <button className="btn bg-white px-2.5 py-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-ink/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="fixed right-0 top-0 z-50 flex h-full w-72 flex-col gap-1 border-l-[3px] border-ink bg-cream p-4"
              initial={{ x: 300 }} animate={{ x: 0 }} exit={{ x: 300 }} transition={{ type: 'spring', damping: 24 }}
            >
              <button className="btn mb-3 self-end bg-white px-2.5 py-2" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
              {NAV.map(n => link(n, true))}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:py-10">
        <div key={loc.pathname} className="page-enter">
          <Suspense fallback={<div className="grid min-h-[40vh] place-items-center"><DbIcon role="leader" size={56} /></div>}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <footer className="border-t-[3px] border-ink bg-white/70 px-4 py-5 text-center text-sm font-bold text-ink/60">
        <div>Educational simulation with demo data only — not a real grading system.</div>
        <div className="mt-1 inline-flex items-center gap-1.5"><HardDrive className="h-4 w-4" /> Your progress is saved only in this browser on this device.</div>
      </footer>
    </div>
    </MotionConfig>
  )
}
