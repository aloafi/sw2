import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'ar'
type T = (en: string, ar: string) => string

const Ctx = createContext<{ lang: Lang; t: T; toggle: () => void }>({ lang: 'en', t: en => en, toggle: () => {} })

function saved(): Lang {
  try { return localStorage.getItem('race-lang') === 'ar' ? 'ar' : 'en' } catch { return 'en' }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(saved)
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem('race-lang', lang) } catch { /* private mode */ }
  }, [lang])
  const t: T = (en, ar) => (lang === 'ar' ? ar : en)
  return <Ctx.Provider value={{ lang, t, toggle: () => setLang(l => (l === 'en' ? 'ar' : 'en')) }}>{children}</Ctx.Provider>
}

export const useLang = () => useContext(Ctx)
