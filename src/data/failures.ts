import type { LucideIcon } from 'lucide-react'
import { Hourglass, PackageX, Power, Unplug } from 'lucide-react'
import type { DbStatus } from '../components/DbIcon'
import type { LinkState, NodeId } from '../components/Stage'

export type FailureId = 'crash' | 'lag' | 'cut' | 'bad'
export type LogLevel = 'INFO' | 'OK' | 'WARN' | 'ERROR'
/** time, database, event, status, version */
export type LogRow = [string, string, string, LogLevel, string]

export interface Shot { label: 'Before' | 'During' | 'After'; caption: string; st: [DbStatus, DbStatus, DbStatus]; v: [string, string, string] }

export interface Scenario {
  id: FailureId
  name: string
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
    id: 'crash', name: 'Crash', icon: Power, color: 'bg-coral', soft: 'bg-coral-soft',
    flow: 'Leader stops → writes are refused → Followers keep the last value',
    status: { leader: 'down' }, links: { f1: 'off', f2: 'off' }, values: { leader: '✖', f1: '87', f2: '87' },
    symptom: 'The Leader stops. New grades are refused. Followers still answer with the last value they had.',
    trigger: { notebook: 'leader_alive = False   # make write_grade() refuse writes', docker: 'docker compose stop leader' },
    fix: 'Restart the Leader. Its saved data is still there; Followers catch up from the log. (Or promote a Follower to be the new Leader — that is failover.)',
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
      { label: 'Before', caption: 'All nodes = 87', st: ['up', 'up', 'up'], v: ['87', '87', '87'] },
      { label: 'During', caption: 'Leader down, write refused', st: ['down', 'up', 'up'], v: ['✖', '87', '87'] },
      { label: 'After', caption: 'Restarted, all = 95', st: ['up', 'up', 'up'], v: ['95', '95', '95'] },
    ],
    table: [['87', 'down', '95'], ['87', '87', '95'], ['87', '87', '95'], ['Yes', 'No', 'Yes'], ['Yes', 'Yes', 'Yes']],
  },
  {
    id: 'lag', name: 'Replication Lag', icon: Hourglass, color: 'bg-sun', soft: 'bg-sun-soft',
    flow: 'Leader updated → Follower 2 is waiting → old data appears',
    status: { f2: 'lag' }, links: { f2: 'slow' }, values: { leader: '95', f1: '95', f2: '87' },
    symptom: 'Follower 2 is slow. Reading from it returns the old grade: a stale read.',
    trigger: { notebook: 'replicate(followers[1], lag_seconds=10)', docker: 'docker compose pause follower2' },
    fix: 'Send a user’s reads to the Leader right after they write (Read-Your-Writes), or wait until the Follower catches up.',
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
      { label: 'Before', caption: 'All nodes = 87', st: ['up', 'up', 'up'], v: ['87', '87', '87'] },
      { label: 'During', caption: 'F2 still 87 → stale read', st: ['up', 'up', 'lag'], v: ['95', '95', '87'] },
      { label: 'After', caption: 'F2 caught up, all = 95', st: ['up', 'up', 'up'], v: ['95', '95', '95'] },
    ],
    table: [['87', '95', '95'], ['87', '95', '95'], ['87', '87', '95'], ['Yes', 'Yes', 'Yes'], ['Yes', 'No', 'Yes']],
  },
  {
    id: 'cut', name: 'Network Cut', icon: Unplug, color: 'bg-sky', soft: 'bg-sky-soft',
    flow: 'Link cut → Follower 2 is alive but unreachable → it falls behind',
    status: { f2: 'cut' }, links: { f2: 'cut' }, values: { leader: '95', f1: '95', f2: '87' },
    symptom: 'Follower 2 is running but cannot be reached. Updates cannot get to it, so it falls further behind with every write. Unlike lag, nothing arrives until the link is back.',
    trigger: { notebook: '# skip replicate(followers[1]) for the next few writes', docker: 'docker network disconnect <project>_default <follower2-container>' },
    fix: 'Reconnect. Follower 2 asks for everything after its last version and catches up — eventually all copies agree again.',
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
      { label: 'Before', caption: 'All nodes = 87', st: ['up', 'up', 'up'], v: ['87', '87', '87'] },
      { label: 'During', caption: 'F2 cut off, still 87', st: ['up', 'up', 'cut'], v: ['95', '95', '87'] },
      { label: 'After', caption: 'Reconnected, all = 95', st: ['up', 'up', 'up'], v: ['95', '95', '95'] },
    ],
    table: [['87', '95', '95'], ['87', '95', '95'], ['87', '87', '95'], ['Yes', 'Yes', 'Yes'], ['Yes', 'No', 'Yes']],
  },
  {
    id: 'bad', name: 'Bad Release', icon: PackageX, color: 'bg-violet', soft: 'bg-violet-soft',
    flow: 'Buggy code writes 950 → replication copies it everywhere → every copy is wrong',
    status: { leader: 'bad', f1: 'bad', f2: 'bad' }, links: {}, values: { leader: '950', f1: '950', f2: '950' },
    symptom: 'A buggy release writes 950 instead of 95. Replication faithfully copies the mistake to every Follower. All three copies agree — and all three are wrong.',
    trigger: { notebook: 'write_grade("STU-001", 95 * 10)   # the "bug"', docker: 'Run the write with the buggy client: grade * 10' },
    fix: 'Roll back the release, then put the correct value back from a backup (or rewrite it). Replicas cannot help here: they already copied the bad value.',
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
      { label: 'Before', caption: 'All nodes = 87', st: ['up', 'up', 'up'], v: ['87', '87', '87'] },
      { label: 'During', caption: 'All copies = 950 (wrong)', st: ['bad', 'bad', 'bad'], v: ['950', '950', '950'] },
      { label: 'After', caption: 'Rolled back, all = 95', st: ['up', 'up', 'up'], v: ['95', '95', '95'] },
    ],
    table: [['87', '950', '95'], ['87', '950', '95'], ['87', '950', '95'], ['Yes', 'Yes', 'Yes'], ['Yes', 'Yes, but wrong', 'Yes']],
  },
]

export const scenario = (id?: string) => SCENARIOS.find(s => s.id === id)
