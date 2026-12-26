'use client'
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { useT } from '@/lib/i18n/client'

const SCALE = 2.2
const HOLD_MS = 160 // палец задержался на фото дольше: это приближение, а не прокрутка
type Point = { x: number; y: number } // доли ширины и высоты фото, 0..1

// Приближение прямо на месте. Мышь: наводим, и увеличенный участок идёт за курсором.
// Телефон: держим палец и ведём, отпустили — фото вернулось. Короткое нажатие оставляет
// фото приближенным до следующего нажатия. Обычная прокрутка страницы и листание работают.
export default function ZoomPhoto({ children, onSwipe }: { children: ReactNode; onSwipe: (d: number) => void }) {
  const t = useT()
  const ref = useRef<HTMLButtonElement>(null)
  const [at, setAt] = useState<Point | null>(null)
  const [locked, setLocked] = useState(false)
  const lockedRef = useRef(false)
  const swipe = useRef(onSwipe)
  swipe.current = onSwipe

  const point = useCallback((x: number, y: number): Point => {
    const r = ref.current!.getBoundingClientRect()
    const part = (n: number) => Math.max(0, Math.min(1, n))
    return { x: part((x - r.left) / r.width), y: part((y - r.top) / r.height) }
  }, [])
  const lock = useCallback((on: boolean) => { lockedRef.current = on; setLocked(on) }, [])

  // touchmove должен уметь отменять прокрутку, поэтому слушатели не через React (там они passive)
  useEffect(() => {
    const el = ref.current!
    let start: { x: number; y: number } | null = null
    let mode: 'wait' | 'zoom' | 'move' = 'wait'
    let dragged = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const stop = () => { clearTimeout(timer); start = null }
    const onStart = (e: TouchEvent) => {
      if (e.touches.length > 1) { stop(); if (!lockedRef.current) setAt(null); return }
      const { clientX: x, clientY: y } = e.touches[0]
      start = { x, y }
      dragged = false
      mode = lockedRef.current ? 'zoom' : 'wait'
      if (mode === 'wait') timer = setTimeout(() => { mode = 'zoom'; dragged = true; setAt(point(x, y)) }, HOLD_MS)
    }
    const onMove = (e: TouchEvent) => {
      if (!start || e.touches.length > 1) return
      const { clientX: x, clientY: y } = e.touches[0]
      const far = Math.hypot(x - start.x, y - start.y) > 10
      if (mode === 'wait' && far) { mode = 'move'; clearTimeout(timer) }
      if (mode !== 'zoom') return
      if (e.cancelable) e.preventDefault()
      if (far) dragged = true
      if (dragged) setAt(point(x, y))
    }
    const onEnd = (e: TouchEvent) => {
      if (!start) return
      const { clientX: x, clientY: y } = e.changedTouches[0]
      const dx = x - start.x, dy = y - start.y
      stop()
      // Без этого браузер после касания пришлёт ещё и события мыши
      if (e.cancelable) e.preventDefault()
      if (mode === 'move') {
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) swipe.current(dx < 0 ? 1 : -1)
      } else if (mode === 'wait') { lock(true); setAt(point(x, y)) }
      else if (!lockedRef.current) setAt(null)
      else if (!dragged) { lock(false); setAt(null) }
    }
    const onCancel = () => { stop(); if (!lockedRef.current) setAt(null) }
    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: false })
    el.addEventListener('touchend', onEnd, { passive: false })
    el.addEventListener('touchcancel', onCancel)
    return () => {
      clearTimeout(timer)
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', onCancel)
    }
  }, [point, lock])

  const onMouse = (e: React.PointerEvent) => { if (e.pointerType === 'mouse') setAt(point(e.clientX, e.clientY)) }
  const k = (SCALE - 1) * 100
  return (
    <button ref={ref} type="button" className={`pdp-zoom ${at ? 'on' : ''}`} aria-label={at ? t('Отдалить') : t('Приблизить фото')}
      onPointerEnter={onMouse} onPointerMove={onMouse}
      onPointerLeave={e => { if (e.pointerType === 'mouse') setAt(null) }}
      onClick={e => { if (e.detail === 0) { lock(!at); setAt(at ? null : { x: .5, y: .5 }) } }}
      onBlur={() => { if (lockedRef.current) { lock(false); setAt(null) } }}>
      <span className="pdp-zoom-photo" style={at ? { transform: `translate(${-at.x * k}%, ${-at.y * k}%) scale(${SCALE})` } : undefined}>{children}</span>
      {(!at || locked) && (
        <span className="pdp-zoom-label">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" /><path d={locked ? 'M15.500 15.500L21 21M7.500 10.500h6' : 'M15.500 15.500L21 21M10.500 7.500v6M7.500 10.500h6'} /></svg>
          {locked ? t('Отдалить') : <><span className="for-mouse">{t('Наведите, чтобы приблизить')}</span><span className="for-touch">{t('Нажмите, чтобы приблизить')}</span></>}
        </span>
      )}
    </button>
  )
}
