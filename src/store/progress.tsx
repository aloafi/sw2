import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { STEPS, TASKS, type StepId } from '../data/project'

export interface Member { id: string; name: string; color: string }
export interface Report { what: string; why: string; solution: string; concepts: string }

interface State {
  done: Record<string, boolean>
  members: Member[]
  roleAssign: Record<string, string[]>
  taskAssign: Record<string, string>
  report: Report
  failure: string
}

const KEY = 'rgs-progress-v1'
const EMPTY: State = {
  done: {}, members: [], roleAssign: {}, taskAssign: {},
  report: { what: '', why: '', solution: '', concepts: '' }, failure: '',
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw)
    return { ...EMPTY, ...parsed, report: { ...EMPTY.report, ...(parsed.report ?? {}) } }
  } catch {
    return EMPTY
  }
}

const COLORS = ['#8B6CFF', '#3CCFB4', '#FF7A6B', '#5AB0FF', '#FFC845', '#FF9EC7']

function useProgressState() {
  const [s, setS] = useState<State>(load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage unavailable */ }
  }, [s])

  const api = useMemo(() => {
    const doneCount = TASKS.filter(t => s.done[t.id]).length
    const stepDone = (id: StepId) => TASKS.filter(t => t.step === id).every(t => s.done[t.id])
    const currentStep = STEPS.find(st => !stepDone(st.id)) ?? null
    return {
      ...s,
      doneCount,
      total: TASKS.length,
      percent: Math.round((doneCount / TASKS.length) * 100),
      stepDone,
      stepProgress: (id: StepId) => {
        const ts = TASKS.filter(t => t.step === id)
        return { done: ts.filter(t => s.done[t.id]).length, total: ts.length }
      },
      currentStep,
      toggle: (id: string) => setS(p => ({ ...p, done: { ...p.done, [id]: !p.done[id] } })),
      addMember: (name: string) => setS(p => ({
        ...p,
        members: [...p.members, { id: crypto.randomUUID?.() ?? String(Date.now()), name, color: COLORS[p.members.length % COLORS.length] }],
      })),
      removeMember: (id: string) => setS(p => ({
        ...p,
        members: p.members.filter(m => m.id !== id),
        roleAssign: Object.fromEntries(Object.entries(p.roleAssign).map(([k, v]) => [k, v.filter(x => x !== id)])),
        taskAssign: Object.fromEntries(Object.entries(p.taskAssign).filter(([, v]) => v !== id)),
      })),
      toggleRole: (roleId: string, memberId: string) => setS(p => {
        const cur = p.roleAssign[roleId] ?? []
        const next = cur.includes(memberId) ? cur.filter(x => x !== memberId) : [...cur, memberId]
        return { ...p, roleAssign: { ...p.roleAssign, [roleId]: next } }
      }),
      assignTask: (taskId: string, memberId: string) => setS(p => ({ ...p, taskAssign: { ...p.taskAssign, [taskId]: memberId } })),
      setReport: (k: keyof Report, v: string) => setS(p => ({ ...p, report: { ...p.report, [k]: v } })),
      setFailure: (f: string) => setS(p => ({ ...p, failure: f })),
      reset: () => setS(EMPTY),
      member: (id?: string) => s.members.find(m => m.id === id),
    }
  }, [s])
  return api
}

type Api = ReturnType<typeof useProgressState>
const Ctx = createContext<Api | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const api = useProgressState()
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useProgress() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useProgress outside provider')
  return v
}
