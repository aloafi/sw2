import type { LucideIcon } from 'lucide-react'
import { Hourglass, PackageX, Power, Unplug } from 'lucide-react'
import type { DbStatus } from '../components/DbIcon'
import type { LinkState, NodeId } from '../components/Stage'

export type FailureId = 'crash' | 'lag' | 'cut' | 'bad'
export type LogLevel = 'INFO' | 'OK' | 'WARN' | 'ERROR'
/** time, database, event, status, version */
export type LogRow = [string, string, string, LogLevel, string]

export interface Shot { label: 'قبل' | 'أثناء' | 'بعد'; caption: string; st: [DbStatus, DbStatus, DbStatus]; v: [string, string, string] }

export interface Scenario {
  id: FailureId
  name: string
  en: string
  icon: LucideIcon
  color: string
  soft: string
  /** one line: Leader updated → ... */
  flow: string
  status: Partial<Record<NodeId, DbStatus>>
  links: Partial<Record<'f1' | 'f2', LinkState>>
  values: Record<NodeId, string>
  symptom: string
  trigger: { notebook: string; docker: string }
  fix: string
  concepts: string[]
  /** true when the Replication Lab can reproduce this failure */
  inLab: boolean
  log: LogRow[]
  shots: Shot[]
  /** Before / During / After table example (5 rows x 3 cols) */
  table: string[][]
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'crash', name: 'تعطّل الرئيسية', en: 'Crash', icon: Power, color: 'bg-coral', soft: 'bg-coral-soft',
    flow: 'الرئيسية طاحت ← الكتابة تنرفض ← التابعات تحتفظ بآخر قيمة',
    status: { leader: 'down' }, links: { f1: 'off', f2: 'off' }, values: { leader: '✖', f1: '87', f2: '87' },
    symptom: 'الرئيسية وقفت. أي درجة جديدة تنرفض، والتابعات للحين ترد بآخر قيمة عندها.',
    trigger: { notebook: 'leader_alive = False   # make write_grade() refuse writes', docker: 'docker compose stop leader' },
    fix: 'شغّل الرئيسية من جديد. بياناتها المحفوظة موجودة، والتابعات تلحق من السجل. (أو رقّ تابعة تصير هي الرئيسية — هذا اسمه Failover.)',
    concepts: ['Crash Recovery', 'Failover'],
    inLab: true,
    log: [
      ['10:02:11', 'leader', 'write STU-001 grade=87', 'OK', 'v1'],
      ['10:02:11', 'follower1', 'applied', 'OK', 'v1'],
      ['10:02:11', 'follower2', 'applied', 'OK', 'v1'],
      ['10:04:00', 'tester', 'stopped leader', 'WARN', '—'],
      ['10:04:02', 'client', 'write STU-001 grade=95 refused: leader down', 'ERROR', '—'],
      ['10:04:03', 'client', 'read follower1 STU-001 -> 87', 'INFO', 'v1'],
      ['10:05:10', 'leader', 'restarted, saved data intact', 'OK', 'v1'],
      ['10:05:12', 'leader', 'write STU-001 grade=95', 'OK', 'v2'],
      ['10:05:12', 'follower1', 'applied', 'OK', 'v2'],
      ['10:05:13', 'follower2', 'applied', 'OK', 'v2'],
    ],
    shots: [
      { label: 'قبل', caption: 'الكل = 87', st: ['up', 'up', 'up'], v: ['87', '87', '87'] },
      { label: 'أثناء', caption: 'الرئيسية طاحت، الكتابة انرفضت', st: ['down', 'up', 'up'], v: ['✖', '87', '87'] },
      { label: 'بعد', caption: 'رجعت تشتغل، الكل = 95', st: ['up', 'up', 'up'], v: ['95', '95', '95'] },
    ],
    table: [['87', 'طايحة', '95'], ['87', '87', '95'], ['87', '87', '95'], ['نعم', 'لا', 'نعم'], ['نعم', 'نعم', 'نعم']],
  },
  {
    id: 'lag', name: 'تأخير النسخ', en: 'Replication Lag', icon: Hourglass, color: 'bg-sun', soft: 'bg-sun-soft',
    flow: 'الرئيسية تحدّثت ← التابعة 2 للحين تنتظر ← تطلع بيانات قديمة',
    status: { f2: 'lag' }, links: { f2: 'slow' }, values: { leader: '95', f1: '95', f2: '87' },
    symptom: 'التابعة 2 بطيئة. لو قريت منها تطلع لك الدرجة القديمة — هذي قراءة بيانات قديمة (Stale Read).',
    trigger: { notebook: 'replicate(followers[1], lag_seconds=10)', docker: 'docker compose pause follower2' },
    fix: 'بعد ما يكتب المستخدم، ودّ قراءته للرئيسية (Read-Your-Writes)، أو انتظر لين التابعة تلحق.',
    concepts: ['Replication Lag', 'Stale Read', 'Read-Your-Writes'],
    inLab: true,
    log: [
      ['10:02:11', 'leader', 'write STU-001 grade=87', 'OK', 'v1'],
      ['10:02:11', 'follower1', 'applied', 'OK', 'v1'],
      ['10:02:11', 'follower2', 'applied', 'OK', 'v1'],
      ['10:03:40', 'tester', 'lag injected on follower2 (10s)', 'WARN', '—'],
      ['10:03:42', 'leader', 'write STU-001 grade=95', 'OK', 'v2'],
      ['10:03:42', 'follower1', 'applied', 'OK', 'v2'],
      ['10:03:43', 'client', 'read follower2 STU-001 -> 87 (expected 95) STALE', 'ERROR', 'v1'],
      ['10:03:52', 'follower2', 'caught up, applied', 'OK', 'v2'],
      ['10:03:53', 'client', 'read follower2 STU-001 -> 95', 'OK', 'v2'],
    ],
    shots: [
      { label: 'قبل', caption: 'الكل = 87', st: ['up', 'up', 'up'], v: ['87', '87', '87'] },
      { label: 'أثناء', caption: 'التابعة 2 للحين 87 ← قراءة قديمة', st: ['up', 'up', 'lag'], v: ['95', '95', '87'] },
      { label: 'بعد', caption: 'التابعة 2 لحقت، الكل = 95', st: ['up', 'up', 'up'], v: ['95', '95', '95'] },
    ],
    table: [['87', '95', '95'], ['87', '95', '95'], ['87', '87', '95'], ['نعم', 'نعم', 'نعم'], ['نعم', 'لا', 'نعم']],
  },
  {
    id: 'cut', name: 'انقطاع الشبكة', en: 'Network Cut', icon: Unplug, color: 'bg-sky', soft: 'bg-sky-soft',
    flow: 'الاتصال انقطع ← التابعة 2 شغّالة بس ما توصلها ← تتأخر أكثر وأكثر',
    status: { f2: 'cut' }, links: { f2: 'cut' }, values: { leader: '95', f1: '95', f2: '87' },
    symptom: 'التابعة 2 شغّالة بس ما يوصلها شي. كل كتابة جديدة تزيد تأخرها. الفرق عن التأخير: هنا ما يوصل ولا شي لين يرجع الاتصال.',
    trigger: { notebook: '# skip replicate(followers[1]) for the next few writes', docker: 'docker network disconnect <project>_default <follower2-container>' },
    fix: 'رجّع الاتصال. التابعة 2 تطلب كل اللي بعد آخر إصدار عندها وتلحق — وبالنهاية كل النسخ تتطابق.',
    concepts: ['Network Partition', 'Eventual Consistency'],
    inLab: false,
    log: [
      ['10:02:11', 'leader', 'write STU-001 grade=87', 'OK', 'v1'],
      ['10:02:11', 'follower1', 'applied', 'OK', 'v1'],
      ['10:02:11', 'follower2', 'applied', 'OK', 'v1'],
      ['10:06:00', 'tester', 'disconnected follower2 from network', 'WARN', '—'],
      ['10:06:05', 'leader', 'write STU-001 grade=95', 'OK', 'v2'],
      ['10:06:05', 'follower1', 'applied', 'OK', 'v2'],
      ['10:06:05', 'leader', 'send to follower2 failed: unreachable', 'ERROR', 'v2'],
      ['10:06:20', 'client', 'read follower2 STU-001 -> 87 STALE', 'ERROR', 'v1'],
      ['10:07:00', 'tester', 'reconnected follower2', 'OK', '—'],
      ['10:07:01', 'follower2', 'resumed from v1, applied', 'OK', 'v2'],
    ],
    shots: [
      { label: 'قبل', caption: 'الكل = 87', st: ['up', 'up', 'up'], v: ['87', '87', '87'] },
      { label: 'أثناء', caption: 'التابعة 2 مقطوعة، للحين 87', st: ['up', 'up', 'cut'], v: ['95', '95', '87'] },
      { label: 'بعد', caption: 'رجع الاتصال، الكل = 95', st: ['up', 'up', 'up'], v: ['95', '95', '95'] },
    ],
    table: [['87', '95', '95'], ['87', '95', '95'], ['87', '87', '95'], ['نعم', 'نعم', 'نعم'], ['نعم', 'لا', 'نعم']],
  },
  {
    id: 'bad', name: 'إصدار فيه خطأ', en: 'Bad Release', icon: PackageX, color: 'bg-violet', soft: 'bg-violet-soft',
    flow: 'كود فيه خطأ يكتب 950 ← النسخ ينقله للكل ← كل النسخ غلط',
    status: { leader: 'bad', f1: 'bad', f2: 'bad' }, links: {}, values: { leader: '950', f1: '950', f2: '950' },
    symptom: 'إصدار فيه خطأ كتب 950 بدل 95. والنسخ نقل الغلط بأمانة لكل التابعات. الثلاث نسخ متطابقة — والثلاث غلط.',
    trigger: { notebook: 'write_grade("STU-001", 95 * 10)   # the "bug"', docker: 'Run the write with the buggy client: grade * 10' },
    fix: 'ارجع للإصدار السابق (Rollback)، ورجّع القيمة الصحيحة من نسخة احتياطية (Backup) أو اكتبها من جديد. النسخ هنا ما تفيد: هي نفسها نسخت الغلط.',
    concepts: ['Replication ≠ Backup', 'Rollback'],
    inLab: false,
    log: [
      ['10:02:11', 'leader', 'write STU-001 grade=87', 'OK', 'v1'],
      ['10:02:11', 'follower1', 'applied', 'OK', 'v1'],
      ['10:02:11', 'follower2', 'applied', 'OK', 'v1'],
      ['10:08:00', 'tester', 'deployed release 1.1 (buggy)', 'WARN', '—'],
      ['10:08:04', 'leader', 'write STU-001 grade=950', 'ERROR', 'v2'],
      ['10:08:04', 'follower1', 'applied grade=950', 'WARN', 'v2'],
      ['10:08:04', 'follower2', 'applied grade=950', 'WARN', 'v2'],
      ['10:09:30', 'tester', 'rolled back to release 1.0', 'OK', '—'],
      ['10:09:40', 'leader', 'write STU-001 grade=95 (restored)', 'OK', 'v3'],
      ['10:09:40', 'follower1', 'applied', 'OK', 'v3'],
      ['10:09:40', 'follower2', 'applied', 'OK', 'v3'],
    ],
    shots: [
      { label: 'قبل', caption: 'الكل = 87', st: ['up', 'up', 'up'], v: ['87', '87', '87'] },
      { label: 'أثناء', caption: 'كل النسخ = 950 (غلط)', st: ['bad', 'bad', 'bad'], v: ['950', '950', '950'] },
      { label: 'بعد', caption: 'رجعنا للإصدار السابق، الكل = 95', st: ['up', 'up', 'up'], v: ['95', '95', '95'] },
    ],
    table: [['87', '950', '95'], ['87', '950', '95'], ['87', '950', '95'], ['نعم', 'نعم', 'نعم'], ['نعم', 'نعم، بس غلط', 'نعم']],
  },
]

export const scenario = (id?: string) => SCENARIOS.find(s => s.id === id)
