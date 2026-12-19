import { ArrowLeft, ArrowRight, ListChecks } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useEffect, type ReactElement } from "react"
import { CheckItem, MemberChips, PageHeader, ProgressBar, Section, WhyButton } from '../components/ui'
import { STEPS, TASKS, type StepId } from '../data/project'
import { useProgress } from '../store/progress'
import PlanStep from './steps/Plan'
import BuildStep from './steps/Build'
import BreakStep from './steps/Break'
import EvidenceStep from './steps/Evidence'
import ExplainStep from './steps/Explain'
import PresentStep from './steps/Present'

const BODY: Record<StepId, () => ReactElement> = {
  plan: PlanStep, build: BuildStep, break: BreakStep, evidence: EvidenceStep, explain: ExplainStep, present: PresentStep,
}

export default function StepPage() {
  const { id } = useParams()
  const p = useProgress()
  const idx = STEPS.findIndex(s => s.id === id)
  const visit = p.visitStep
  useEffect(() => { if (idx >= 0) visit(STEPS[idx].id) }, [idx, visit])
  if (idx < 0) return <Navigate to="/journey" replace />
  const step = STEPS[idx]
  const prev = STEPS[idx - 1], next = STEPS[idx + 1]
  const Body = BODY[step.id]
  const sp = p.stepProgress(step.id)

  return (
    <div>
      {/* stepper */}
      <div className="mb-8 flex items-center gap-1 overflow-x-auto pb-2 sm:gap-2">
        {STEPS.map((s, i) => {
          const active = s.id === step.id
          const done = p.stepDone(s.id)
          return (
            <div key={s.id} className="flex items-center gap-1 sm:gap-2">
              <Link
                to={`/journey/${s.id}`}
                className={`flex items-center gap-1.5 rounded-full border-2 border-ink px-2.5 py-1 font-display text-sm font-semibold whitespace-nowrap ${
                  active ? `${s.color} shadow-[0_3px_0_0_var(--color-ink)]` : done ? 'bg-mint-soft' : 'bg-white'}`}
                aria-current={active ? 'step' : undefined}
              >
                <span className={`grid h-5 w-5 place-items-center rounded-full text-xs ${active ? 'bg-ink text-white' : done ? 'bg-mint' : 'bg-ink/10'}`}>{done ? '✓' : s.num}</span>
                <span className={active ? '' : 'hidden md:inline'}>{s.title}</span>
              </Link>
              {i < STEPS.length - 1 && <span className="h-0.5 w-3 bg-ink/30 sm:w-5" />}
            </div>
          )
        })}
      </div>

      <PageHeader icon={step.icon} color={step.color} kicker={`الخطوة ${step.num} من 6`} title={step.title} sub={step.goal} />
      <div className="-mt-4 mb-4 flex max-w-md items-center gap-3">
        <ProgressBar value={(sp.done / sp.total) * 100} className="h-2.5 flex-1" />
        <span className="text-sm font-bold text-ink/55">{sp.done} من {sp.total}</span>
      </div>
      <WhyButton text={step.why} />

      <Body />

      <Section title="مهام الخطوة" icon={ListChecks}>
        <div className="card grid gap-2 p-4 sm:p-5">
          {TASKS.filter(t => t.step === step.id).map(t => (
            <CheckItem key={t.id} checked={!!p.done[t.id]} onToggle={() => p.toggle(t.id)} label={t.label}
              meta={<MemberChips members={p.taskMembers(t.id)} />} />
          ))}
          <Link to="/team" className="mt-1 text-sm font-bold text-ink/60 underline decoration-2 underline-offset-4">وزّع هالمهام على الفريق ←</Link>
        </div>
      </Section>

      <div className="flex flex-wrap justify-between gap-3">
        {prev ? <Link to={`/journey/${prev.id}`} className="btn bg-white"><ArrowRight className="h-5 w-5" /> الخطوة {prev.num}: {prev.title}</Link> : <span />}
        {next
          ? <Link to={`/journey/${next.id}`} className={`btn ${next.color}`}>إذا خلصت، روح للخطوة {next.num}: {next.title} <ArrowLeft className="h-5 w-5" /></Link>
          : <Link to="/progress" className="btn bg-mint">وش أنجزت إلى الآن؟ <ArrowLeft className="h-5 w-5" /></Link>}
      </div>
    </div>
  )
}
