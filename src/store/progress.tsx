import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { STEPS, TASKS, LAB_MISSIONS, type StepId } from '../data/project'

export interface Member { id: string; name: string; color: string }
export interface Report { what: string; why: string; solution: string; concepts: string }
export type Tool = 'notebook' | 'docker'

/** Everything the student creates, in one place. Saved to Local Storage under the original key. */
export interface State {
  schema: 2
  done: Record<string, boolean>
  members: Member[]
  roleAssign: Record<string, string[]>
  /** taskId -> member ids (a task can belong to several members) */
  taskAssign: Record<string, string[]>
  report: Report
  failure: string
  tool: Tool
  labMissions: Record<string, boolean>
  /** Before / After table: 5 rows x 3 columns (before, during, after) */
  evidence: string[][]
  /** one member id per presentation segment */
  speakers: string[]
  selfScore: Record<string, number>
  lastStep: StepId | ''
  savedAt: number
}

export const KEY = 'rgs-progress-v1'
export const EVIDENCE_INIT: string[][] = [['87', '95', '95'], ['87', '95', '95'], ['87', '87', '95'], ['Yes', 'Yes', 'Yes'], ['Yes', 'No', 'Yes']]

const EMPTY: State = {
  schema: 2,
  done: {}, members: [], roleAssign: {}, taskAssign: {},
  report: { what: '', why: '', solution: '', concepts: '' }, failure: '',
  tool: 'notebook', labMissions: {}, evidence: EVIDENCE_INIT, speakers: [], selfScore: {}, lastStep: '', savedAt: 0,
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)

/** Safe migration: v1 stored taskAssign as taskId -> memberId (string). Everything else is kept as-is. */
export function migrate(raw: unknown): State {
  if (!isObj(raw)) return EMPTY
  const taskAssign: Record<string, string[]> = {}
  if (isObj(raw.taskAssign)) {
    for (const [k, v] of Object.entries(raw.taskAssign)) {
      if (typeof v === 'string') { if (v) taskAssign[k] = [v] }
      else if (Array.isArray(v)) taskAssign[k] = v.filter((x): x is string => typeof x === 'string')
    }
  }
  const evidence = Array.isArray(raw.evidence) && raw.evidence.length === 5 && raw.evidence.every(r => Array.isArray(r) && r.length === 3)
    ? (raw.evidence as unknown[][]).map(r => r.map(c => String(c ?? '')))
    : EVIDENCE_INIT
  const stepIds = STEPS.map(s => s.id) as string[]
  return {
    ...EMPTY,
    done: isObj(raw.done) ? (raw.done as Record<string, boolean>) : {},
    members: Array.isArray(raw.members) ? (raw.members as Member[]).filter(m => m && typeof m.id === 'string' && typeof m.name === 'string') : [],
    roleAssign: isObj(raw.roleAssign) ? (raw.roleAssign as Record<string, string[]>) : {},
    taskAssign,
    report: { ...EMPTY.report, ...(isObj(raw.report) ? (raw.report as Partial<Report>) : {}) },
    failure: typeof raw.failure === 'string' ? raw.failure : '',
    tool: raw.tool === 'docker' ? 'docker' : 'notebook',
    labMissions: isObj(raw.labMissions) ? (raw.labMissions as Record<string, boolean>) : {},
    evidence,
    speakers: Array.isArray(raw.speakers) ? (raw.speakers as unknown[]).map(x => (typeof x === 'string' ? x : '')) : [],
    selfScore: isObj(raw.selfScore) ? (raw.selfScore as Record<string, number>) : {},
    lastStep: typeof raw.lastStep === 'string' && stepIds.includes(raw.lastStep) ? (raw.lastStep as StepId) : '',
    savedAt: typeof raw.savedAt === 'number' ? raw.savedAt : 0,
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? migrate(JSON.parse(raw)) : EMPTY
  } catch {
    return EMPTY
  }
}

export const MEMBER_COLORS = ['#8B6CFF', '#3CCFB4', '#FF7A6B', '#5AB0FF', '#FFC845', '#FF9EC7', '#A6E36B', '#FFA65C']

function useProgressState() {
  const [s, setS] = useState<State>(load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage unavailable */ }
  }, [s])

  const api = useMemo(() => {
    const set = (fn: (p: State) => Partial<State>) => setS(p => ({ ...p, ...fn(p), savedAt: Date.now() }))
    const doneCount = TASKS.filter(t => s.done[t.id]).length
    const stepDone = (id: StepId) => TASKS.filter(t => t.step === id).every(t => s.done[t.id])
    const currentStep = STEPS.find(st => !stepDone(st.id)) ?? null
    const missionsDone = LAB_MISSIONS.filter(m => s.labMissions[m.id]).length
    const started = doneCount > 0 || s.lastStep !== '' || s.members.length > 0
    const allDone = doneCount === TASKS.length
    return {
      ...s,
      doneCount,
      total: TASKS.length,
      percent: Math.round((doneCount / TASKS.length) * 100),
      missionsDone,
      started,
      allDone,
      /** Where "Start / Continue Project" should go. */
      resumePath: allDone ? '/progress' : !started ? '/journey/plan' : `/journey/${s.lastStep || currentStep?.id || 'plan'}`,
      stepDone,
      stepProgress: (id: StepId) => {
        const ts = TASKS.filter(t => t.step === id)
        return { done: ts.filter(t => s.done[t.id]).length, total: ts.length }
      },
      currentStep,
      toggle: (id: string) => set(p => ({ done: { ...p.done, [id]: !p.done[id] } })),
      markDone: (id: string) => set(p => (p.done[id] ? {} : { done: { ...p.done, [id]: true } })),
      addMember: (name: string) => set(p => ({
        members: [...p.members, { id: crypto.randomUUID?.() ?? String(Date.now()), name, color: MEMBER_COLORS[p.members.length % MEMBER_COLORS.length] }],
      })),
      setMemberColor: (id: string, color: string) => set(p => ({ members: p.members.map(m => (m.id === id ? { ...m, color } : m)) })),
      removeMember: (id: string) => set(p => ({
        members: p.members.filter(m => m.id !== id),
        roleAssign: Object.fromEntries(Object.entries(p.roleAssign).map(([k, v]) => [k, v.filter(x => x !== id)])),
        taskAssign: Object.fromEntries(Object.entries(p.taskAssign).map(([k, v]) => [k, v.filter(x => x !== id)])),
        speakers: p.speakers.map(x => (x === id ? '' : x)),
      })),
      toggleRole: (roleId: string, memberId: string) => set(p => {
        const cur = p.roleAssign[roleId] ?? []
        return { roleAssign: { ...p.roleAssign, [roleId]: cur.includes(memberId) ? cur.filter(x => x !== memberId) : [...cur, memberId] } }
      }),
      toggleTaskMember: (taskId: string, memberId: string) => set(p => {
        const cur = p.taskAssign[taskId] ?? []
        return { taskAssign: { ...p.taskAssign, [taskId]: cur.includes(memberId) ? cur.filter(x => x !== memberId) : [...cur, memberId] } }
      }),
      setReport: (k: keyof Report, v: string) => set(p => ({ report: { ...p.report, [k]: v } })),
      setFailure: (f: string) => set(() => ({ failure: f })),
      setTool: (t: Tool) => set(() => ({ tool: t })),
      completeMission: (id: string) => set(p => (p.labMissions[id] ? {} : { labMissions: { ...p.labMissions, [id]: true } })),
      resetMissions: () => set(() => ({ labMissions: {} })),
      setEvidenceCell: (r: number, c: number, v: string) => set(p => ({ evidence: p.evidence.map((row, ri) => (ri === r ? row.map((x, ci) => (ci === c ? v : x)) : row)) })),
      resetEvidence: () => set(() => ({ evidence: EVIDENCE_INIT })),
      setSpeaker: (i: number, id: string) => set(p => { const sp = [...p.speakers]; sp[i] = id; return { speakers: sp } }),
      setSelfScore: (id: string, v: number) => set(p => ({ selfScore: { ...p.selfScore, [id]: v } })),
      visitStep: (id: StepId) => setS(p => (p.lastStep === id ? p : { ...p, lastStep: id })),
      reset: () => setS({ ...EMPTY, savedAt: Date.now() }),
      member: (id?: string) => s.members.find(m => m.id === id),
      taskMembers: (taskId: string) => (s.taskAssign[taskId] ?? []).map(id => s.members.find(m => m.id === id)).filter((m): m is Member => !!m),
    }
  }, [s])
  return api
}

export type Api = ReturnType<typeof useProgressState>
const Ctx = createContext<Api | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const api = useProgressState()
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProgress() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useProgress outside provider')
  return v
}
