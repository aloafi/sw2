import type { LucideIcon } from 'lucide-react'
import {
  ClipboardList, Hammer, Bomb, Camera, FileText, Presentation,
  Crown, PenTool, Code2, Bug, FolderSearch, NotebookPen,
} from 'lucide-react'

export type StepId = 'plan' | 'build' | 'break' | 'evidence' | 'explain' | 'present'

export interface Step {
  id: StepId
  num: number
  title: string
  tagline: string
  icon: LucideIcon
  color: string // tailwind bg class
  soft: string
}

export const STEPS: Step[] = [
  { id: 'plan', num: 1, title: 'Plan', tagline: 'Read the card, split roles, draw the system.', icon: ClipboardList, color: 'bg-violet', soft: 'bg-violet-soft' },
  { id: 'build', num: 2, title: 'Build', tagline: 'Code it in a Python Notebook or Docker with fake data.', icon: Hammer, color: 'bg-mint', soft: 'bg-mint-soft' },
  { id: 'break', num: 3, title: 'Break It', tagline: 'Crash, lag, cut, or ship a bad release — on purpose.', icon: Bomb, color: 'bg-coral', soft: 'bg-coral-soft' },
  { id: 'evidence', num: 4, title: 'Record Evidence', tagline: 'Logs, screenshots, and a before / after table.', icon: Camera, color: 'bg-sky', soft: 'bg-sky-soft' },
  { id: 'explain', num: 5, title: 'Explain', tagline: 'A one-page report: what, why, fix, concepts.', icon: FileText, color: 'bg-sun', soft: 'bg-sun-soft' },
  { id: 'present', num: 6, title: 'Present', tagline: '5 minutes + questions. Everyone speaks.', icon: Presentation, color: 'bg-pink', soft: 'bg-coral-soft' },
]

export interface Task { id: string; step: StepId; label: string; evidence?: boolean }

export const TASKS: Task[] = [
  { id: 'p1', step: 'plan', label: 'Read the project card and list the requirements' },
  { id: 'p2', step: 'plan', label: 'Agree on team roles' },
  { id: 'p3', step: 'plan', label: 'Draw the system diagram (Leader + 2 Followers)' },
  { id: 'b1', step: 'build', label: 'Set up a Python Notebook or Docker' },
  { id: 'b2', step: 'build', label: 'Create fake (demo) grade records' },
  { id: 'b3', step: 'build', label: 'Create the Leader and 2 Followers' },
  { id: 'b4', step: 'build', label: 'Show a new grade replicating to both Followers' },
  { id: 'k1', step: 'break', label: 'Pick a failure: Crash, Lag, Network Cut, or Bad Release' },
  { id: 'k2', step: 'break', label: 'Run the failure and watch what the system does' },
  { id: 'k3', step: 'break', label: 'Apply a fix and confirm the data is consistent again' },
  { id: 'e1', step: 'evidence', label: 'Save the logs', evidence: true },
  { id: 'e2', step: 'evidence', label: 'Take screenshots (before, during, after)', evidence: true },
  { id: 'e3', step: 'evidence', label: 'Fill the Before / After table', evidence: true },
  { id: 'x1', step: 'explain', label: 'Answer the 4 report questions' },
  { id: 'x2', step: 'explain', label: 'Name the course concepts you used' },
  { id: 'x3', step: 'explain', label: 'Keep the report to one page' },
  { id: 'r1', step: 'present', label: 'Prepare a 5-minute demo / slides' },
  { id: 'r2', step: 'present', label: 'Rehearse: every member has a speaking part' },
  { id: 'r3', step: 'present', label: 'Prepare answers for likely questions' },
]

export interface Role { id: string; name: string; does: string; steps: StepId[]; icon: LucideIcon; color: string }

export const ROLES: Role[] = [
  { id: 'lead', name: 'Team Lead', does: 'Keeps the timeline, splits work, runs meetings.', steps: ['plan', 'present'], icon: Crown, color: 'bg-sun' },
  { id: 'architect', name: 'Architect', does: 'Designs and draws the Leader → Followers diagram.', steps: ['plan'], icon: PenTool, color: 'bg-violet' },
  { id: 'builder', name: 'Builder', does: 'Writes the code and the fake data.', steps: ['build'], icon: Code2, color: 'bg-mint' },
  { id: 'breaker', name: 'Breaker', does: 'Designs and runs the failure tests.', steps: ['break'], icon: Bug, color: 'bg-coral' },
  { id: 'recorder', name: 'Recorder', does: 'Collects logs, screenshots, and the before / after table.', steps: ['evidence'], icon: FolderSearch, color: 'bg-sky' },
  { id: 'writer', name: 'Writer', does: 'Turns the results into the one-page report.', steps: ['explain'], icon: NotebookPen, color: 'bg-pink' },
]

export interface RubricItem { id: string; title: string; marks: number; color: string; hex: string; steps: StepId[]; looksFor: string[]; individual?: boolean }

export const RUBRIC: RubricItem[] = [
  { id: 'design', title: 'System Design & Diagram', marks: 4, color: 'bg-violet', hex: '#8B6CFF', steps: ['plan'], looksFor: ['Leader and both Followers shown', 'Arrows show the replication direction', 'Reads and writes are labelled'] },
  { id: 'build', title: 'Working Build', marks: 5, color: 'bg-mint', hex: '#3CCFB4', steps: ['build'], looksFor: ['Runs in a Notebook or Docker', 'Writes go to the Leader', 'Followers receive the updates', 'Uses fake data only'] },
  { id: 'failure', title: 'Failure Test & Evidence', marks: 4, color: 'bg-coral', hex: '#FF7A6B', steps: ['break', 'evidence'], looksFor: ['A failure is actually triggered', 'Logs and screenshots show it', 'Before / after table'] },
  { id: 'report', title: 'Report: Correct Concepts', marks: 4, color: 'bg-sun', hex: '#FFC845', steps: ['explain'], looksFor: ['What and why are explained', 'The fix is clear', 'Course terms used correctly'] },
  { id: 'present', title: 'Presentation & Teamwork', marks: 3, color: 'bg-pink', hex: '#FF9EC7', steps: ['present'], looksFor: ['Fits in 5 minutes', 'Every member speaks', 'Handles questions'], individual: true },
]

export const RUBRIC_TOTAL = RUBRIC.reduce((s, r) => s + r.marks, 0)

export const STUDENTS = [
  { id: 'STU-001', name: 'Demo Student A' },
  { id: 'STU-002', name: 'Demo Student B' },
  { id: 'STU-003', name: 'Demo Student C' },
]

export const GLOSSARY = [
  { id: 'leader', term: 'Leader', def: 'The one database that accepts writes and sends every change to the others.' },
  { id: 'follower', term: 'Follower', def: 'A copy that receives changes from the Leader and can serve reads.' },
  { id: 'replication', term: 'Replication', def: 'Keeping the same data on several machines by copying every change.' },
  { id: 'lag', term: 'Replication Lag', def: 'The delay between a write on the Leader and its arrival on a Follower.' },
  { id: 'stale', term: 'Stale Read', def: 'Reading an old value from a Follower that has not caught up yet.' },
  { id: 'ryw', term: 'Read-Your-Writes', def: 'A promise that after you write something, your own next read shows it.' },
  { id: 'recovery', term: 'Crash Recovery', def: 'Restarting a failed node and replaying the log so it catches up.' },
] as const

export const FAQ = [
  { q: 'Do we use real student grades?', a: 'No. Use fake demo data only — invented IDs and numbers.' },
  { q: 'Notebook or Docker?', a: 'Either works. A Python Notebook is the quickest; Docker gives you three real containers.' },
  { q: 'How many databases do we need?', a: 'Three: one Leader and two Followers.' },
  { q: 'How many failures should we test?', a: 'At least one, done properly with evidence. More is a bonus, not a requirement.' },
  { q: 'How long is the report?', a: 'One page. Answer: what happened, why, the solution, and the course concepts.' },
  { q: 'How long is the presentation?', a: '5 minutes, then questions. Every team member must speak.' },
  { q: 'Is the presentation mark shared?', a: 'No. The 3 Presentation & Teamwork marks are given to each student individually.' },
  { q: 'Where is my progress saved?', a: 'In this browser (Local Storage). Same device and browser = same progress.' },
]
