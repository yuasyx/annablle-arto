'use client'
import { useEffect, useState } from 'react'
import { sectionByKey } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'
import { SectionArt } from './SectionArt'

// Занавес при переходе между разделами: цветная панель с названием раздела
// закрывает экран, открывается новая страница, панель уезжает дальше.
const KEY = 'opt-curtain'
const EVT = 'opt-curtain'
export const CURTAIN_MS = 520

type Dir = 'ltr' | 'rtl'
type State = { section: string; dir: Dir; phase: 'in' | 'out' } | null

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Запускает занавес и через CURTAIN_MS вызывает go() (переход на страницу). */
export function playCurtain(section: string, go: () => void) {
  if (reduced()) { go(); return }
  const dir: Dir = section === 'tapki' ? 'rtl' : 'ltr'
  try { sessionStorage.setItem(KEY, JSON.stringify({ section, dir, t: Date.now() })) } catch {}
  window.dispatchEvent(new CustomEvent(EVT, { detail: { section, dir } }))
  setTimeout(go, CURTAIN_MS)
}

export default function SectionCurtain() {
  const t = useT()
  const [st, setSt] = useState<State>(null)

  useEffect(() => {
    // Новая страница: если пришли через занавес — открываем его
    try {
      const raw = sessionStorage.getItem(KEY)
      if (raw) {
        sessionStorage.removeItem(KEY)
        const v = JSON.parse(raw)
        if (Date.now() - v.t < 5000) {
          setSt({ section: v.section, dir: v.dir, phase: 'out' })
          setTimeout(() => setSt(null), 800)
        }
      }
    } catch {}
    const on = (e: Event) => {
      const d = (e as CustomEvent).detail
      setSt({ section: d.section, dir: d.dir, phase: 'in' })
    }
    window.addEventListener(EVT, on)
    return () => window.removeEventListener(EVT, on)
  }, [])

  if (!st) return null
  const info = sectionByKey(st.section)
  return (
    <div className={`opt-curtain opt-curtain-${st.section} ${st.dir} ${st.phase}`} aria-hidden="true">
      <div className="opt-curtain-inner">
        <SectionArt section={st.section} className="opt-curtain-art" />
        <span className="opt-curtain-title">{t(info?.label || '')}</span>
      </div>
    </div>
  )
}
