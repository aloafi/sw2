import type { LucideIcon } from 'lucide-react'
import {
  ClipboardList, Hammer, Bomb, Camera, FileText, Presentation,
  Crown, PenTool, Code2, Bug, FolderSearch, NotebookPen,
} from 'lucide-react'

export type StepId = 'plan' | 'build' | 'break' | 'evidence' | 'explain' | 'present'

export interface Step {
  id: StepId
  num: number
  /** Arabic title shown to the student */
  title: string
  /** original English step name from the project card */
  en: string
  tagline: string
  icon: LucideIcon
  color: string // tailwind bg class
  soft: string
  /** one-sentence goal */
  goal: string
  /** what the student must have at the end */
  need: string
  /** "وش فايدة هالخطوة؟" */
  why: string
}

export const STEPS: Step[] = [
  { id: 'plan', num: 1, title: 'خطّط', en: 'PLAN', tagline: 'اقرأ المطلوب، وزّعوا الأدوار، وارسم النظام.', icon: ClipboardList, color: 'bg-violet', soft: 'bg-violet-soft',
    goal: 'افهم المشروع وجهّز فريقك قبل ما تبدأ.', need: 'دور لكل شخص، ومخطط للنظام.',
    why: 'المخطط عليه 4 درجات، وتوزيع الأدوار من البداية يمنع إن اثنين يسوون نفس الشغل وما أحد يوثّق.' },
  { id: 'build', num: 2, title: 'ابنِ', en: 'BUILD', tagline: 'اكتبه في Python Notebook أو Docker ببيانات وهمية.', icon: Hammer, color: 'bg-mint', soft: 'bg-mint-soft',
    goal: 'شغّل نظام نسخ صغير ببيانات وهمية.', need: 'قاعدة رئيسية وقاعدتين تابعة، وكتابة توصل للاثنتين.',
    why: 'النظام الشغّال هو أكبر بند في التقييم (5 درجات)، وكل الخطوات الجاية تحتاج نظام يشتغل.' },
  { id: 'break', num: 3, title: 'خرّبه', en: 'BREAK IT', tagline: 'طيّح، أخّر، اقطع، أو انشر نسخة فيها خطأ — بقصد.', icon: Bomb, color: 'bg-coral', soft: 'bg-coral-soft',
    goal: 'خرّب النظام بقصد وشوف وش يصير.', need: 'عطل واحد على الأقل، تسويه وتصلّحه.',
    why: 'النسخ ما يبيّن فهمك إلا لا صار فيه مشكلة. هنا تثبت إنك فاهم، مو بس ناسخ كود.' },
  { id: 'evidence', num: 4, title: 'وثّق اللي صار', en: 'RECORD', tagline: 'سجلات، لقطات شاشة، وجدول قبل وبعد.', icon: Camera, color: 'bg-sky', soft: 'bg-sky-soft',
    goal: 'أثبت اللي صار بالسجلات والصور والجدول.', need: 'السجلات، ولقطات قبل وأثناء وبعد، والجدول.',
    why: 'بدون أدلة المصحح ما يقدر يشوف اختبارك. الاختبار والأدلة عليهم 4 درجات.' },
  { id: 'explain', num: 5, title: 'اشرح', en: 'EXPLAIN', tagline: 'تقرير صفحة وحدة: وش صار، ليش، الحل، المفاهيم.', icon: FileText, color: 'bg-sun', soft: 'bg-sun-soft',
    goal: 'اشرح العطل في تقرير صفحة وحدة.', need: 'أربع إجابات: وش صار، ليش، الحل، المفاهيم.',
    why: 'التقرير يبيّن إنك تستخدم مصطلحات المقرر صح — عليه 4 درجات.' },
  { id: 'present', num: 6, title: 'اعرض', en: 'PRESENT', tagline: '5 دقايق وبعدها أسئلة. الكل يتكلم.', icon: Presentation, color: 'bg-pink', soft: 'bg-coral-soft',
    goal: 'اعرض كل شي في 5 دقايق، وكل واحد يتكلم.', need: 'عرض مضبوط على 5 دقايق، ولكل عضو جزء.',
    why: 'درجة العرض والعمل الجماعي (3 درجات) فردية لكل طالب. إذا ما تكلمت، ما تاخذها.' },
]

export interface Task { id: string; step: StepId; label: string; evidence?: boolean }

export const TASKS: Task[] = [
  { id: 'p1', step: 'plan', label: 'اقرأ بطاقة المشروع واكتب المتطلبات' },
  { id: 'p2', step: 'plan', label: 'اتفقوا على أدوار الفريق' },
  { id: 'p3', step: 'plan', label: 'ارسم مخطط النظام (رئيسية + تابعتين)' },
  { id: 'b1', step: 'build', label: 'جهّز Python Notebook أو Docker' },
  { id: 'b2', step: 'build', label: 'سوِّ درجات وهمية للتجربة' },
  { id: 'b3', step: 'build', label: 'سوِّ القاعدة الرئيسية والتابعتين' },
  { id: 'b4', step: 'build', label: 'بيّن إن الدرجة الجديدة توصل للتابعتين' },
  { id: 'k1', step: 'break', label: 'اختر عطل: تعطّل، تأخير، قطع اتصال، أو إصدار فيه خطأ' },
  { id: 'k2', step: 'break', label: 'سوِّ العطل ولاحظ وش يسوي النظام' },
  { id: 'k3', step: 'break', label: 'طبّق الحل وتأكد إن البيانات رجعت متطابقة' },
  { id: 'e1', step: 'evidence', label: 'احفظ السجلات (Logs)', evidence: true },
  { id: 'e2', step: 'evidence', label: 'صوّر الشاشة: قبل، أثناء، بعد', evidence: true },
  { id: 'e3', step: 'evidence', label: 'عبِّ جدول قبل وبعد', evidence: true },
  { id: 'x1', step: 'explain', label: 'جاوب أسئلة التقرير الأربعة' },
  { id: 'x2', step: 'explain', label: 'اذكر مفاهيم المقرر اللي استخدمتها' },
  { id: 'x3', step: 'explain', label: 'خلّ التقرير صفحة وحدة' },
  { id: 'r1', step: 'present', label: 'جهّز عرض أو تجربة مدتها 5 دقايق' },
  { id: 'r2', step: 'present', label: 'تدرّبوا: كل عضو له جزء يتكلم فيه' },
  { id: 'r3', step: 'present', label: 'جهّزوا إجابات للأسئلة المتوقعة' },
]

export interface Role { id: string; name: string; en: string; does: string; steps: StepId[]; icon: LucideIcon; color: string }

export const ROLES: Role[] = [
  { id: 'lead', name: 'قائد الفريق', en: 'Team Lead', does: 'يمسك الجدول الزمني، يوزّع الشغل، ويدير الاجتماعات.', steps: ['plan', 'present'], icon: Crown, color: 'bg-sun' },
  { id: 'architect', name: 'المصمّم', en: 'Architect', does: 'يصمم ويرسم مخطط الرئيسية والتابعتين.', steps: ['plan'], icon: PenTool, color: 'bg-violet' },
  { id: 'builder', name: 'المبرمج', en: 'Builder', does: 'يكتب الكود والبيانات الوهمية.', steps: ['build'], icon: Code2, color: 'bg-mint' },
  { id: 'breaker', name: 'المخرّب', en: 'Breaker', does: 'يخطط اختبارات الأعطال وينفذها.', steps: ['break'], icon: Bug, color: 'bg-coral' },
  { id: 'recorder', name: 'الموثّق', en: 'Recorder', does: 'يجمع السجلات واللقطات وجدول قبل وبعد.', steps: ['evidence'], icon: FolderSearch, color: 'bg-sky' },
  { id: 'writer', name: 'الكاتب', en: 'Writer', does: 'يحوّل النتائج لتقرير صفحة وحدة.', steps: ['explain'], icon: NotebookPen, color: 'bg-pink' },
]

export interface RubricItem { id: string; title: string; en: string; marks: number; color: string; hex: string; steps: StepId[]; looksFor: string[]; individual?: boolean }

export const RUBRIC: RubricItem[] = [
  { id: 'design', title: 'تصميم النظام والمخطط', en: 'System Design & Diagram', marks: 4, color: 'bg-violet', hex: '#8B6CFF', steps: ['plan'], looksFor: ['الرئيسية والتابعتين واضحين في الرسم', 'الأسهم توضح اتجاه النسخ', 'مكان الكتابة والقراءة مكتوب'] },
  { id: 'build', title: 'نظام شغّال', en: 'Working Build', marks: 5, color: 'bg-mint', hex: '#3CCFB4', steps: ['build'], looksFor: ['يشتغل على Notebook أو Docker', 'الكتابة تروح للرئيسية', 'التابعتين يستقبلون التحديثات', 'بيانات وهمية فقط'] },
  { id: 'failure', title: 'اختبار العطل والأدلة', en: 'Failure Test & Evidence', marks: 4, color: 'bg-coral', hex: '#FF7A6B', steps: ['break', 'evidence'], looksFor: ['العطل صار فعلاً', 'السجلات واللقطات تبيّنه', 'جدول قبل وبعد'] },
  { id: 'report', title: 'التقرير: مفاهيم صحيحة', en: 'Report: Correct Concepts', marks: 4, color: 'bg-sun', hex: '#FFC845', steps: ['explain'], looksFor: ['وش صار وليش، مشروحة', 'الحل واضح', 'المصطلحات مستخدمة صح'] },
  { id: 'present', title: 'العرض والعمل الجماعي', en: 'Presentation & Teamwork', marks: 3, color: 'bg-pink', hex: '#FF9EC7', steps: ['present'], looksFor: ['ما يتعدى 5 دقايق', 'كل عضو يتكلم', 'يتعامل مع الأسئلة'], individual: true },
]

export const RUBRIC_TOTAL = RUBRIC.reduce((s, r) => s + r.marks, 0)

export const STUDENTS = [
  { id: 'STU-001', name: 'طالب تجريبي أ' },
  { id: 'STU-002', name: 'طالب تجريبي ب' },
  { id: 'STU-003', name: 'طالب تجريبي ج' },
]

/** term = English course term (kept as-is), ar = short Arabic name used across the UI */
export const GLOSSARY = [
  { id: 'leader', term: 'Leader', ar: 'القاعدة الرئيسية', def: 'هي الوحيدة اللي تقبل الكتابة، وترسل كل تغيير للباقين.' },
  { id: 'follower', term: 'Follower', ar: 'القاعدة التابعة', def: 'نسخة تستقبل التغييرات من الرئيسية، وتقدر ترد على القراءة.' },
  { id: 'replication', term: 'Replication', ar: 'نسخ البيانات', def: 'نخلّي نفس البيانات على أكثر من جهاز، بنسخ كل تغيير.' },
  { id: 'lag', term: 'Replication Lag', ar: 'تأخر وصول التحديث', def: 'الوقت بين الكتابة على الرئيسية ووصولها للتابعة.' },
  { id: 'stale', term: 'Stale Read', ar: 'قراءة بيانات قديمة', def: 'تقرأ من تابعة ما وصلها آخر تحديث، فتطلع لك قيمة قديمة.' },
  { id: 'ryw', term: 'Read-Your-Writes', ar: 'تشوف آخر شي كتبته', def: 'تضمن إنك تشوف آخر تحديث سويته، في قراءتك اللي بعده.' },
  { id: 'recovery', term: 'Crash Recovery', ar: 'استعادة النظام بعد التعطل', def: 'تشغّل القاعدة اللي طاحت من جديد، وتلحق بالتحديثات من السجل.' },
] as const

/** A short worked example for each glossary term. */
export const GLOSSARY_EXAMPLE: Record<(typeof GLOSSARY)[number]['id'], string> = {
  leader: 'تحفظ STU-001 = 95. الرئيسية بس اللي تقبلها.',
  follower: 'التابعة 1 يوصلها 95 بعد لحظة، وتقدر ترد على القراءة.',
  replication: 'الرئيسية ← التابعة 1 والتابعة 2: نفس الـ95 عند الثلاث.',
  lag: 'التابعة 2 وصلها الـ95 متأخر 10 ثواني.',
  stale: 'خلال هالعشر ثواني، التابعة 2 ترد بـ87.',
  ryw: 'كتبت 95، فقراءتك اللي بعدها تروح لقاعدة عندها 95.',
  recovery: 'الرئيسية ترجع تشتغل وبياناتها المحفوظة موجودة، والتابعات تلحق من السجل.',
}

/** Missions in the Replication Lab. Completed automatically from what the student actually does. */
export const LAB_MISSIONS = [
  { id: 'lag', text: 'شغّل تأخير النسخ' },
  { id: 'write', text: 'اكتب درجة جديدة' },
  { id: 'readF2', text: 'اقرأ من التابعة 2' },
  { id: 'readLeader', text: 'اقرأ من الرئيسية' },
  { id: 'ryw', text: 'فعّل Read-Your-Writes' },
  { id: 'recover', text: 'طيّح الرئيسية، وبعدين رجّعها' },
] as const

export const FAQ = [
  { q: 'نستخدم درجات حقيقية؟', a: 'لا. بيانات وهمية بس — أرقام وأسماء من عندك.' },
  { q: 'Python Notebook ولا Docker؟', a: 'الاثنين ينفعون. الـNotebook أسرع بداية، والـDocker يعطيك ثلاث حاويات حقيقية.' },
  { q: 'كم قاعدة بيانات نحتاج؟', a: 'ثلاث: رئيسية وحدة وتابعتين.' },
  { q: 'كم عطل لازم نجرب؟', a: 'واحد على الأقل، مضبوط ومعه أدلة. الزيادة اختيارية.' },
  { q: 'كم طول التقرير؟', a: 'صفحة وحدة، تقريباً 450 كلمة.' },
  { q: 'كم مدة العرض؟', a: '5 دقايق، وبعدها أسئلة. كل عضو لازم يتكلم.' },
  { q: 'درجة العرض فردية؟', a: 'إيه. الـ3 درجات حقت العرض والعمل الجماعي لكل طالب لحاله.' },
  { q: 'وين ينحفظ إنجازي؟', a: 'في هالمتصفح على هالجهاز بس (Local Storage). ما ينرسل لأي سيرفر. جهاز ثاني أو متصفح ممسوح يبدأ من الصفر.' },
]
