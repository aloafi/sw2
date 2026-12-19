import { AnimatePresence, motion } from 'framer-motion'
import { Container, Code2, Database, ListChecks, NotebookPen, Play, RotateCcw, Table2, TerminalSquare, Wrench } from 'lucide-react'
import { useState } from 'react'
import { useProgress } from '../../store/progress'
import CodeBlock from '../../components/CodeBlock'
import Stage, { POS } from '../../components/Stage'
import { Bidi, Section } from '../../components/ui'

const NOTEBOOK = `# Replicated Grades Store — Python Notebook version (fake data only)
import sqlite3, time

def make_db(name):
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE grades(student_id TEXT PRIMARY KEY, course TEXT, grade INT, version INT)")
    return {"name": name, "conn": conn, "applied": 0}

leader    = make_db("leader")
followers = [make_db("follower1"), make_db("follower2")]
log = []   # replication log: every write, in order

def write_grade(student_id, grade):
    version = len(log) + 1
    leader["conn"].execute("INSERT OR REPLACE INTO grades VALUES (?,?,?,?)",
                           (student_id, "CS-DEMO", grade, version))
    log.append((student_id, grade, version))
    print(f"[leader] wrote {student_id}={grade} v{version}")

def replicate(follower, lag_seconds=0):
    time.sleep(lag_seconds)                      # simulate replication lag
    for sid, g, v in log[follower["applied"]:]:
        follower["conn"].execute("INSERT OR REPLACE INTO grades VALUES (?,?,?,?)",
                                 (sid, "CS-DEMO", g, v))
    follower["applied"] = len(log)
    print(f"[{follower['name']}] caught up to v{len(log)}")

def read(db, student_id):
    row = db["conn"].execute("SELECT grade FROM grades WHERE student_id=?", (student_id,)).fetchone()
    return row[0] if row else None

write_grade("STU-001", 87)
for f in followers: replicate(f)
write_grade("STU-001", 95)
replicate(followers[0])                 # follower2 is "lagging" — not replicated yet
print(read(leader, "STU-001"), read(followers[0], "STU-001"), read(followers[1], "STU-001"))
# -> 95 95 87   (stale read on follower2!)`

const DOCKER = `# docker-compose.yml — 1 leader + 2 followers (Redis replication, fake data)
services:
  leader:
    image: redis:7
    ports: ["6379:6379"]
  follower1:
    image: redis:7
    command: redis-server --replicaof leader 6379
    depends_on: [leader]
  follower2:
    image: redis:7
    command: redis-server --replicaof leader 6379
    depends_on: [leader]

# --- try it ---
# docker compose up -d
# docker compose exec leader    redis-cli HSET grade:STU-001 course CS-DEMO grade 95
# docker compose exec follower1 redis-cli HGET grade:STU-001 grade   -> "95"
# docker compose exec follower2 redis-cli INFO replication            -> role:slave, link up`

const ROWS = [
  { id: 'STU-001', name: 'طالب تجريبي أ', course: 'CS-DEMO', grade: 87, v: 1 },
  { id: 'STU-002', name: 'طالب تجريبي ب', course: 'CS-DEMO', grade: 92, v: 2 },
  { id: 'STU-003', name: 'طالب تجريبي ج', course: 'CS-DEMO', grade: 78, v: 3 },
]

const CELLS = [
  { title: 'سوِّ ثلاث قواعد بيانات', note: 'رئيسية وحدة، وتابعتين فاضيتين.',
    nb: { code: 'leader = make_db("leader")\nfollowers = [make_db("follower1"), make_db("follower2")]', out: '' },
    dk: { code: 'docker compose up -d', out: 'Container leader     Started\nContainer follower1  Started\nContainer follower2  Started' } },
  { title: 'اكتب الدرجة 95 على الرئيسية', note: 'STU-001 = 95 توصل للرئيسية بس.',
    nb: { code: 'write_grade("STU-001", 95)', out: '[leader] wrote STU-001=95 v1' },
    dk: { code: 'docker compose exec leader redis-cli HSET grade:STU-001 course CS-DEMO grade 95', out: '(integer) 2' } },
  { title: 'انسخ للتابعات', note: 'الرئيسية ترسل التغيير للتابعتين.',
    nb: { code: 'for f in followers: replicate(f)', out: '[follower1] caught up to v1\n[follower2] caught up to v1' },
    dk: { code: 'docker compose exec follower1 redis-cli INFO replication', out: 'role:slave\nmaster_host:leader\nmaster_link_status:up' } },
  { title: 'اقرأ من كل القواعد', note: 'الثلاث يرجعون 95. متطابقة!',
    nb: { code: 'print(read(leader, "STU-001"), read(followers[0], "STU-001"), read(followers[1], "STU-001"))', out: '95 95 95' },
    dk: { code: 'docker compose exec follower2 redis-cli HGET grade:STU-001 grade', out: '95' } },
]

const EXPLAIN = {
  notebook: {
    does: ['يسوي 3 قواعد SQLite في الذاكرة: رئيسية وتابعتين.', 'الدالة write_grade() تكتب على الرئيسية بس، وتضيف التغيير للسجل (log).', 'الدالة replicate() تنسخ للتابعة كل اللي في السجل وما وصلها.', 'آخر سطور تتخطى التابعة 2 بقصد، عشان تشوف القراءة القديمة.'],
    out: '[leader] wrote STU-001=87 v1\n[follower1] caught up to v1\n[follower2] caught up to v1\n[leader] wrote STU-001=95 v2\n[follower1] caught up to v2\n95 95 87',
  },
  docker: {
    does: ['يشغّل 3 حاويات Redis.', 'follower1 وfollower2 شغّالين بـ--replicaof leader، فـRedis ينسخ عنك.', 'تكتب على leader بس؛ التابعات نسخ للقراءة فقط.', 'وقّف follower2 مؤقتاً (الخطوة 3) عشان تسوي تأخير.'],
    out: '(integer) 2          <- HSET on leader\n95                   <- HGET on follower1\nrole:slave ... master_link_status:up',
  },
}

export default function BuildStep() {
  const p = useProgress()
  const tool = p.tool
  const setTool = p.setTool
  const [cell, setCell] = useState(-1)
  const vals = {
    leader: cell >= 1 ? '95' : cell >= 0 ? '—' : '',
    f1: cell >= 2 ? '95' : cell >= 0 ? '—' : '',
    f2: cell >= 2 ? '95' : cell >= 0 ? '—' : '',
  }
  const badge = (v: string) => v ? <span className={`mt-1 rounded-lg border-2 border-ink px-2 font-mono text-sm font-bold ${v === '95' ? 'bg-sun' : 'bg-white'}`}>{v}</span> : null

  return (
    <>
      <Section title="اختر أداتك" icon={Wrench}>
        <div className="grid gap-3 sm:grid-cols-2">
          {([
            ['notebook', NotebookPen, 'Python Notebook', 'أسرع بداية. ثلاث قواعد SQLite في الذاكرة + سجل.', 'bg-violet-soft'],
            ['docker', Container, 'Docker', 'ثلاث حاويات حقيقية تنسخ عنك لحالها.', 'bg-sky-soft'],
          ] as const).map(([k, Icon, title, text, soft]) => (
            <button key={k} onClick={() => { setTool(k) }} className={`card flex items-start gap-3 p-4 text-start transition ${tool === k ? `${soft} ring-4 ring-sun` : 'opacity-75 hover:opacity-100'}`} aria-pressed={tool === k}>
              <Icon className="h-8 w-8 shrink-0" strokeWidth={2.5} />
              <div>
                <div className="font-display text-lg font-bold">{title}</div>
                <div className="text-sm font-bold text-ink/65">{text}</div>
              </div>
            </button>
          ))}
        </div>
      </Section>

      <Section title="شكل البيانات (وهمية)" icon={Table2}>
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[480px] text-left" dir="ltr">
            <thead className="border-b-[3px] border-ink bg-mint-soft font-display">
              <tr>{['student_id', 'name', 'course', 'grade', 'version'].map(h => <th key={h} className="px-4 py-2.5">{h}</th>)}</tr>
            </thead>
            <tbody className="font-mono text-sm">
              {ROWS.map(r => (
                <tr key={r.id} className="border-b-2 border-ink/10 last:border-0">
                  <td className="px-4 py-2">{r.id}</td><td className="px-4 py-2">{r.name}</td><td className="px-4 py-2">{r.course}</td>
                  <td className="px-4 py-2 font-bold">{r.grade}</td><td className="px-4 py-2">v{r.v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm font-bold text-ink/55">رقم الإصدار <code className="rounded bg-white px-1">version</code> يوضح لك أي قاعدة متأخرة.</p>
      </Section>

      <Section title="شوفه وهو يشتغل" icon={Play}>
        <div className="card grid gap-5 p-4 sm:p-5 lg:grid-cols-[320px_1fr]">
          <div className="flex flex-col gap-2">
            {CELLS.map((c, i) => (
              <div key={c.title} className={`rounded-2xl border-2 border-ink p-3 transition ${i <= cell ? 'bg-mint-soft' : i === cell + 1 ? 'bg-sun-soft' : 'bg-white opacity-60'}`}>
                <div className="font-mono text-xs font-bold text-ink/50" dir="ltr">{tool === 'notebook' ? `In [${i <= cell ? i + 1 : ' '}]` : '$'}</div>
                <div className="font-display font-bold">{c.title}</div>
                {i <= cell && (
                  <>
                    <code className="mt-1 block overflow-x-auto whitespace-pre rounded-lg bg-ink p-1.5 font-mono text-[11px] text-white">{tool === 'notebook' ? c.nb.code : c.dk.code}</code>
                    {(tool === 'notebook' ? c.nb.out : c.dk.out) && <pre className="mt-1 overflow-x-auto rounded-lg border border-ink/20 bg-white p-1.5 font-mono text-[11px]">{tool === 'notebook' ? c.nb.out : c.dk.out}</pre>}
                    <div className="mt-1 text-xs font-bold text-ink/65">{c.note}</div>
                  </>
                )}
              </div>
            ))}
            <div className="mt-1 flex gap-2">
              <button className="btn flex-1 bg-mint" disabled={cell >= CELLS.length - 1} onClick={() => setCell(c => c + 1)}><Play className="h-4 w-4" /> شغّل الخلية اللي بعدها</button>
              <button className="btn bg-white px-3" onClick={() => setCell(-1)} aria-label="من البداية"><RotateCcw className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="relative rounded-2xl border-2 border-dashed border-ink/30 bg-cream/60">
            {cell < 0 ? (
              <div className="grid aspect-[4/3] place-items-center p-6 text-center font-bold text-ink/50 sm:aspect-[16/10]">
                <div><Database className="mx-auto mb-2 h-10 w-10" />اضغط «شغّل الخلية اللي بعدها» عشان تبني النظام.</div>
              </div>
            ) : (
              <Stage className="aspect-square sm:aspect-[16/10]" size="sm" links={{ f1: cell >= 2 ? 'ok' : 'off', f2: cell >= 2 ? 'ok' : 'off' }}
                nodes={{ leader: { badge: badge(vals.leader) }, f1: { badge: badge(vals.f1) }, f2: { badge: badge(vals.f2) } }}>
                <AnimatePresence>
                  {cell === 2 && (['f1', 'f2'] as const).map(f => (
                    <motion.div key={f} className="absolute z-10 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg border-2 border-ink bg-sun text-[10px] font-extrabold"
                      initial={{ left: `${POS.leader.x}%`, top: `${POS.leader.y + 6}%` }} animate={{ left: `${POS[f].x}%`, top: `${POS[f].y - 8}%`, opacity: [1, 1, 0] }} transition={{ duration: 1.2 }}>95</motion.div>
                  ))}
                </AnimatePresence>
              </Stage>
            )}
          </div>
        </div>
      </Section>

      <Section title={tool === 'notebook' ? 'كود البداية — Notebook' : 'كود البداية — Docker'} icon={Code2}>
        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <CodeBlock code={tool === 'notebook' ? NOTEBOOK : DOCKER} title={tool === 'notebook' ? 'grades_store.ipynb' : 'docker-compose.yml'} />
          <div className="flex flex-col gap-3">
            <div className="card p-4">
              <div className="mb-2 flex items-center gap-2 font-display font-bold"><ListChecks className="h-5 w-5" /> وش يسوي الكود؟</div>
              <ul className="flex flex-col gap-1.5">{EXPLAIN[tool].does.map(d => <li key={d} className="text-sm font-bold">• <Bidi>{d}</Bidi></li>)}</ul>
            </div>
            <div className="card p-4">
              <div className="mb-2 flex items-center gap-2 font-display font-bold"><TerminalSquare className="h-5 w-5" /> النتيجة المتوقعة</div>
              <pre className="overflow-x-auto rounded-lg bg-ink p-2 font-mono text-[11px] text-mint">{EXPLAIN[tool].out}</pre>
            </div>
          </div>
        </div>
      </Section>
    </>
  )
}
