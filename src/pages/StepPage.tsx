import { ArrowLeft, ArrowRight, Flag, ListChecks, Target } from 'lucide-react'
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
                  active ? `${s.color} shadow-[2px_2px_0_0_var(--color-ink)]` : done ? 'bg-mint-soft' : 'bg-white'}`}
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

      <PageHeader icon={step.icon} color={step.color} kicker={`Step ${step.num} of 6`} title={step.title} sub={step.tagline} />

      <div className="-mt-3 mb-3 grid gap-3 sm:grid-cols-[1fr_1fr_220px]">
        <div className={`flex items-start gap-2 rounded-2xl border-2 border-ink ${step.soft} p-3 font-bold`}><Target className="mt-0.5 h-5 w-5 shrink-0" /><span><span className="block text-xs font-extrabold uppercase tracking-wider text-ink/55">Goal</span>{step.goal}</span></div>
        <div className="flex items-start gap-2 rounded-2xl border-2 border-ink bg-white p-3 font-bold"><Flag className="mt-0.5 h-5 w-5 shrink-0" /><span><span className="block text-xs font-extrabold uppercase tracking-wider text-ink/55">You need</span>{step.need}</span></div>
        <div className="flex flex-col justify-center gap-1.5 rounded-2xl border-2 border-ink bg-white p-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink/55">Step progress · {sp.done}/{sp.total}</span>
          <ProgressBar value={(sp.done / sp.total) * 100} className="h-4" />
        </div>
      </div>
      <WhyButton text={step.why} />

      <Body />

      <Section title="Step checklist" icon={ListChecks}>
        <div className="card grid gap-2 p-4 sm:p-5">
          {TASKS.filter(t => t.step === step.id).map(t => (
            <CheckItem key={t.id} checked={!!p.done[t.id]} onToggle={() => p.toggle(t.id)} label={t.label}
              meta={<MemberChips members={p.taskMembers(t.id)} />} />
          ))}
          <Link to="/team" className="mt-1 text-sm font-bold text-ink/60 underline decoration-2 underline-offset-4">Assign these tasks to team members →</Link>
        </div>
      </Section>

      <div className="flex flex-wrap justify-between gap-3">
        {prev ? <Link to={`/journey/${prev.id}`} className="btn bg-white"><ArrowLeft className="h-5 w-5" /> Step {prev.num}: {prev.title}</Link> : <span />}
        {next
          ? <Link to={`/journey/${next.id}`} className={`btn ${next.color}`}>Step {next.num}: {next.title} <ArrowRight className="h-5 w-5" /></Link>
          : <Link to="/progress" className="btn bg-mint">See my progress <ArrowRight className="h-5 w-5" /></Link>}
      </div>
    </div>
  )
}
