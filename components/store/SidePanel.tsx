'use client'
import { ReactNode, useEffect, useRef } from 'react'
import { useT } from '@/lib/i18n/client'

// Белая панель, выезжающая справа поверх затемнённой страницы (выбор модели, заявка).
export default function SidePanel({ title, className = '', onClose, children }: { title: ReactNode; className?: string; onClose: () => void; children: ReactNode }) {
  const t = useT()
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { closeRef.current(); return }
      if (e.key !== 'Tab' || !ref.current) return
      // Фокус не уходит на страницу под панелью
      const els = ref.current.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input,select,textarea')
      if (!els.length) return
      const first = els[0], last = els[els.length - 1], cur = document.activeElement
      if (e.shiftKey && (cur === first || cur === ref.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      before?.focus?.({ preventScroll: true })
    }
  }, [])

  return (
    <>
      <div className="shade" onClick={onClose} />
      <div ref={ref} className={`panel ${className}`} role="dialog" aria-modal="true" tabIndex={-1} style={{ outline: 'none' }}>
        <div className="panel-top">
          <span className="caps">{title}</span>
          <button type="button" onClick={onClose} className="panel-close" aria-label={t('Закрыть')}>×</button>
        </div>
        {children}
      </div>
    </>
  )
}
