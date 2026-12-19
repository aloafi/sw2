import { AnimatePresence, motion } from 'framer-motion'
import { FlaskConical, Home, LifeBuoy, ListChecks, Map, Menu, Trophy, Users, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useProgress } from '../store/progress'
import DbIcon from './DbIcon'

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
  const { percent } = useProgress()
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }) }, [loc.pathname])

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
    <div className="min-h-screen">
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
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t-[3px] border-ink bg-white/70 py-5 text-center text-sm font-bold text-ink/60">
        Educational simulation with demo data only — not a real grading system.
      </footer>
    </div>
  )
}
