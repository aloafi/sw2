import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

export default function CodeBlock({ code, title }: { code: string; title?: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* clipboard blocked */ }
  }
  return (
    <div className="overflow-hidden rounded-2xl border-[3px] border-ink bg-[#1F1A3D]" dir="ltr">
      <div className="flex items-center gap-2 border-b-2 border-white/10 px-3 py-2">
        <span className="h-3 w-3 rounded-full bg-coral" /><span className="h-3 w-3 rounded-full bg-sun" /><span className="h-3 w-3 rounded-full bg-mint" />
        <span className="ml-2 font-mono text-xs text-white/60">{title}</span>
        <button onClick={copy} className="ml-auto flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-xs font-bold text-white hover:bg-white/20">
          {copied ? <><Check className="h-3.5 w-3.5" /> تم النسخ</> : <><Copy className="h-3.5 w-3.5" /> انسخ الكود</>}
        </button>
      </div>
      <pre className="max-h-96 overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-[#E9E3FF]"><code>{code}</code></pre>
    </div>
  )
}
