/**
 * Replication Lab engine — ONE reducer holds the whole simulated system.
 * The stage, the values, the table, the read result and the event log are all derived from this state,
 * so they can never disagree.
 *
 * Model (a teaching simulation, not a real database):
 * - The Leader is the only node that accepts writes. Each write gets the next version number.
 * - Replication is asynchronous: the Leader sends a packet to each Follower and does not wait.
 * - "Lag" holds Follower 2's packets in a queue until lag stops (or the system recovers).
 * - A crashed Leader refuses writes and reads. Its saved data is kept; recovery restarts it
 *   and releases any queued packets so every copy catches up.
 */
export type NodeId = 'leader' | 'f1' | 'f2'
export type FollowerId = 'f1' | 'f2'
export type Grades = Record<string, number>
export type Level = 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS'

export interface Packet { id: number; to: FollowerId; student: string; value: number; v: number; delay: number }
export interface LogEntry { id: number; t: string; db: string; level: Level; text: string }
export type ReadResult = {
  kind: 'read'; n: number; from: NodeId; asked: NodeId; student: string; value: number; version: number
  latest: number; latestVersion: number; routed: boolean; rywBroken: boolean; written?: number
}
export type Result = { kind: 'error'; n: number; text: string } | ReadResult

export interface LabState {
  grades: Record<NodeId, Grades>
  /** last version each node has applied */
  ver: Record<NodeId, number>
  leaderUp: boolean
  lag: boolean
  pending: Packet[]
  flying: Packet[]
  logs: LogEntry[]
  lastWrite: { student: string; value: number; v: number } | null
  ryw: boolean
  result: Result | null
  crashedSinceRecover: boolean
  note: string
  seq: number
  /** mission ids reached by the last actions; flushed to the shared store by the page */
  hits: string[]
}

export const INIT_GRADES: Grades = { 'STU-001': 87, 'STU-002': 92, 'STU-003': 78 }
export const INIT_VERSION = 3
export const TRAVEL_MS = 1100
export const STAGGER_MS = 250
export const DB_NAME: Record<NodeId, string> = { leader: 'الرئيسية', f1: 'التابعة 1', f2: 'التابعة 2' }

const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })

export function initLab(): LabState {
  return {
    grades: { leader: { ...INIT_GRADES }, f1: { ...INIT_GRADES }, f2: { ...INIT_GRADES } },
    ver: { leader: INIT_VERSION, f1: INIT_VERSION, f2: INIT_VERSION },
    leaderUp: true, lag: false, pending: [], flying: [],
    logs: [{ id: 0, t: clock(), db: 'النظام', level: 'SUCCESS', text: 'المختبر جاهز. القواعد الثلاث عندها نفس الدرجات (v3).' }],
    lastWrite: null, ryw: false, result: null, crashedSinceRecover: false, note: '', seq: 1, hits: [],
  }
}

export type Action =
  | { type: 'write'; student: string; value: number }
  | { type: 'deliver'; id: number }
  | { type: 'toggleLag' }
  | { type: 'crash' }
  | { type: 'recover' }
  | { type: 'restart' }
  | { type: 'readLeader'; student: string }
  | { type: 'readFollower'; student: string; from: FollowerId }
  | { type: 'toggleRyw' }
  | { type: 'reset' }
  | { type: 'example' }
  | { type: 'clearLog' }
  | { type: 'ackHits' }

function log(s: LabState, db: string, level: Level, text: string): LabState {
  return { ...s, seq: s.seq + 1, logs: [{ id: s.seq, t: clock(), db, level, text }, ...s.logs].slice(0, 60) }
}
const hit = (s: LabState, ...ids: string[]): LabState => ({ ...s, hits: [...s.hits, ...ids] })
const error = (s: LabState, text: string): LabState => ({ ...s, seq: s.seq + 1, result: { kind: 'error', n: s.seq, text } })

/** release queued packets so they fly one after another */
function release(s: LabState): LabState {
  if (!s.pending.length) return s
  const now = s.pending.map((p, i) => ({ ...p, delay: i * STAGGER_MS }))
  return { ...s, flying: [...s.flying, ...now], pending: [] }
}

function write(s0: LabState, student: string, value: number): LabState {
  let s = s0
  if (!s.leaderUp) {
    s = log(s, 'الرئيسية', 'ERROR', `كتابة ${student} = ${value} انرفضت — الرئيسية طايحة`)
    return error(s, 'الكتابة انرفضت: الرئيسية طايحة، وهي الوحيدة اللي تقبل الكتابة. اضغط «رجّع النظام» أول.')
  }
  if (!Number.isInteger(value) || value < 0 || value > 100) return error(s, 'اكتب رقم صحيح من 0 إلى 100.')
  const v = s.ver.leader + 1
  s = { ...s, grades: { ...s.grades, leader: { ...s.grades.leader, [student]: value } }, ver: { ...s.ver, leader: v }, lastWrite: { student, value, v }, result: null, note: '' }
  s = log(s, 'الرئيسية', 'INFO', `كتبت v${v}: ${student} = ${value}. ترسلها للتابعات…`)
  const p1: Packet = { id: s.seq, to: 'f1', student, value, v, delay: 0 }
  const p2: Packet = { id: s.seq + 1, to: 'f2', student, value, v, delay: 0 }
  s = { ...s, seq: s.seq + 2, flying: [...s.flying, p1] }
  if (s.lag) {
    s = { ...s, pending: [...s.pending, p2] }
    s = log(s, 'التابعة 2', 'WARN', `متأخرة — v${v} تنتظر في الطابور`)
  } else s = { ...s, flying: [...s.flying, p2] }
  return hit(s, 'write')
}

export function labReducer(s: LabState, a: Action): LabState {
  switch (a.type) {
    case 'write':
      return write(s, a.student, a.value)

    case 'deliver': {
      const pk = s.flying.find(p => p.id === a.id)
      if (!pk) return s
      // A follower applies the replication log in order: this packet and any older one still on its way.
      const batch = s.flying.filter(p => p.to === pk.to && p.v <= pk.v).sort((x, y) => x.v - y.v)
      let n: LabState = { ...s, flying: s.flying.filter(p => !batch.includes(p)) }
      for (const b of batch) {
        n = { ...n, grades: { ...n.grades, [b.to]: { ...n.grades[b.to], [b.student]: b.value } }, ver: { ...n.ver, [b.to]: Math.max(n.ver[b.to], b.v) } }
        n = log(n, DB_NAME[b.to], 'SUCCESS', `طبّقت v${b.v}: ${b.student} = ${b.value}`)
      }
      return n
    }

    case 'toggleLag': {
      if (s.lag) {
        const n = s.pending.length
        return release(log({ ...s, lag: false }, 'التابعة 2', 'SUCCESS', `وقف التأخير — انطلق ${n} تحديث كان ينتظر`))
      }
      return hit(log({ ...s, lag: true }, 'التابعة 2', 'WARN', 'التأخير شغّال — التحديثات الجديدة بتنتظر قبل ما توصل التابعة 2'), 'lag')
    }

    case 'crash':
      if (!s.leaderUp) return s
      return log({ ...s, leaderUp: false, crashedSinceRecover: true, result: null }, 'الرئيسية', 'ERROR', 'طاحت — الكتابة تنرفض. التابعات تحتفظ باللي عندها.')

    case 'recover': {
      const wasDown = !s.leaderUp
      const queued = s.pending.length
      let n: LabState = { ...s, leaderUp: true, lag: false }
      n = log(n, 'النظام', 'SUCCESS', wasDown
        ? `استعادة: الرئيسية رجعت ببياناتها المحفوظة (v${s.ver.leader})${queued ? `، وانطلق ${queued} تحديث كان ينتظر` : ''}`
        : `استعادة: انشال التأخير${queued ? `، وانطلق ${queued} تحديث كان ينتظر` : ''}`)
      n = release(n)
      if (s.crashedSinceRecover) n = hit({ ...n, crashedSinceRecover: false }, 'recover')
      return n
    }

    case 'restart': {
      if (s.leaderUp) return s
      const n = log({ ...s, leaderUp: true }, 'الرئيسية', 'SUCCESS', `رجعت تشتغل ببياناتها المحفوظة (v${s.ver.leader})`)
      return s.crashedSinceRecover ? hit({ ...n, crashedSinceRecover: false }, 'recover') : n
    }

    case 'readLeader': {
      if (!s.leaderUp) {
        const n = log(s, 'الرئيسية', 'ERROR', 'القراءة فشلت — الرئيسية ما ترد')
        return error(n, 'الرئيسية طايحة وما تقدر ترد. جرّب تابعة (يمكن تكون قديمة) أو رجّع النظام أول.')
      }
      const value = s.grades.leader[a.student]
      const n = log(s, 'الرئيسية', 'INFO', `قراءة ${a.student} = ${value} (محدّثة، v${s.ver.leader})`)
      return hit({ ...n, seq: n.seq + 1, result: { kind: 'read', n: n.seq, from: 'leader', asked: 'leader', student: a.student, value, version: s.ver.leader, latest: value, latestVersion: s.ver.leader, routed: false, rywBroken: false } }, 'readLeader')
    }

    case 'readFollower': {
      const mine = s.lastWrite && s.lastWrite.student === a.student ? s.lastWrite : null
      const fVal = s.grades[a.from][a.student]
      const fVer = s.ver[a.from]
      const latest = s.grades.leader[a.student]
      const behindMyWrite = !!mine && fVer < mine.v
      let n = a.from === 'f2' ? hit(s, 'readF2') : s
      if (s.ryw && behindMyWrite) {
        if (!s.leaderUp) {
          n = log(n, DB_NAME[a.from], 'ERROR', 'Read-Your-Writes يبي قاعدة عندها كتابتك، بس الرئيسية طايحة')
          return error(n, `${DB_NAME[a.from]} ما وصلها اللي كتبته للحين، والرئيسية طايحة. رجّع النظام أول.`)
        }
        n = log(n, DB_NAME[a.from], 'INFO', `Read-Your-Writes: ${DB_NAME[a.from]} متأخرة (v${fVer} أقل من v${mine!.v}) ← القراءة راحت للرئيسية ← ${latest}`)
        return { ...n, seq: n.seq + 1, result: { kind: 'read', n: n.seq, from: 'leader', asked: a.from, student: a.student, value: latest, version: s.ver.leader, latest, latestVersion: s.ver.leader, routed: true, rywBroken: false, written: mine!.value } }
      }
      const stale = fVal !== latest
      n = log(n, DB_NAME[a.from], stale ? 'WARN' : 'INFO', `قراءة ${a.student} = ${fVal}${stale ? ` — قديمة (الرئيسية عندها ${latest})` : ''}`)
      return { ...n, seq: n.seq + 1, result: { kind: 'read', n: n.seq, from: a.from, asked: a.from, student: a.student, value: fVal, version: fVer, latest, latestVersion: s.ver.leader, routed: false, rywBroken: !!mine && fVal !== mine.value, written: mine?.value } }
    }

    case 'toggleRyw': {
      const on = !s.ryw
      const n = log({ ...s, ryw: on }, 'النظام', 'INFO', `Read-Your-Writes ${on ? 'شغّال — قراءتك تروح لقاعدة عندها آخر شي كتبته' : 'مطفي'}`)
      return on ? hit(n, 'ryw') : n
    }

    case 'reset':
      return { ...initLab(), seq: s.seq + 1, logs: [{ id: s.seq, t: clock(), db: 'النظام', level: 'SUCCESS', text: 'رجّعنا المختبر من البداية. كل القواعد رجعت لنفس الدرجات (v3).' }] }

    case 'example': {
      let n = labReducer(s, { type: 'reset' })
      n = labReducer(n, { type: 'toggleLag' })
      n = write(n, 'STU-001', 95)
      return { ...n, note: 'example' }
    }

    case 'clearLog':
      return { ...s, logs: [] }

    case 'ackHits':
      return s.hits.length ? { ...s, hits: [] } : s
  }
}
