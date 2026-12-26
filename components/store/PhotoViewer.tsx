'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { optimizeImage } from '@/lib/utils'
import { useT } from '@/lib/i18n/client'

const MAX = 3
const STEP = 2.2 // приближение по нажатию на фото
type View = { s: number; x: number; y: number }
const FIT: View = { s: 1, x: 0, y: 0 }

// Просмотр фото на весь экран: нажатие, колёсико, щипок и кнопки приближают, перетаскивание двигает.
// Класс pdp-gallery обязателен: по нему работает защита фото (PhotoGuard и globals.css).
export default function PhotoViewer({ images, index, alt, onIndex, onClose }: {
  images: string[]; index: number; alt: string; onIndex: (i: number) => void; onClose: () => void
}) {
  const t = useT()
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const [view, setView] = useState<View>(FIT)
  const [moving, setMoving] = useState(false)
  const viewRef = useRef(view)
  viewRef.current = view
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef({ moved: false, pinched: false, x: 0, y: 0 })
  const many = images.length > 1

  // Приблизить так, чтобы точка (px, py) экрана осталась на месте; фото не уходит за край
  const zoomTo = useCallback((s: number, px?: number, py?: number, dx = 0, dy = 0) => {
    const box = stage.current?.getBoundingClientRect()
    const el = img.current
    if (!box || !el) return
    const v = viewRef.current
    const next = Math.max(1, Math.min(MAX, s))
    const cx = px === undefined ? 0 : px - box.left - box.width / 2
    const cy = py === undefined ? 0 : py - box.top - box.height / 2
    const k = next / v.s
    const lim = (n: number, size: number, room: number) => {
      const m = Math.max(0, (size * next - room) / 2)
      return Math.max(-m, Math.min(m, n))
    }
    const out = {
      s: next,
      x: lim(cx - (cx - v.x) * k + dx, el.offsetWidth, box.width),
      y: lim(cy - (cy - v.y) * k + dy, el.offsetHeight, box.height),
    }
    viewRef.current = out
    setView(out)
  }, [])

  const go = useCallback((d: number) => {
    if (images.length < 2) return
    setView(FIT)
    onIndex((index + d + images.length) % images.length)
  }, [images.length, index, onIndex])

  const keys = useRef({ go, onClose })
  keys.current = { go, onClose }
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    root.current?.focus({ preventScroll: true })
    // На window и раньше панели под просмотром: Escape закрывает только фото
    const onKey = (e: KeyboardEvent) => {
      const act: Record<string, () => void> = {
        Escape: () => keys.current.onClose(),
        ArrowLeft: () => keys.current.go(-1),
        ArrowRight: () => keys.current.go(1),
        '+': () => zoomTo(viewRef.current.s + 0.6), '=': () => zoomTo(viewRef.current.s + 0.6), '-': () => zoomTo(viewRef.current.s - 0.6),
      }
      if (act[e.key]) { e.preventDefault(); e.stopPropagation(); act[e.key](); return }
      if (e.key !== 'Tab' || !root.current) return
      e.stopPropagation()
      const els = root.current.querySelectorAll<HTMLElement>('button:not(:disabled)')
      const first = els[0], last = els[els.length - 1], cur = document.activeElement
      if (e.shiftKey && (cur === first || cur === root.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus() }
    }
    const el = stage.current
    const onWheel = (e: WheelEvent) => { e.preventDefault(); zoomTo(viewRef.current.s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY) }
    const onResize = () => setView(FIT)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', onResize)
    el?.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', onResize)
      el?.removeEventListener('wheel', onWheel)
      document.body.style.overflow = overflow
      before?.focus?.({ preventScroll: true })
    }
  }, [zoomTo])

  function down(e: React.PointerEvent) {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    if (pointers.current.size === 0) gesture.current = { moved: false, pinched: false, x: e.clientX, y: e.clientY }
    else gesture.current.pinched = true
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    setMoving(true)
  }
  function move(e: React.PointerEvent) {
    const was = pointers.current.get(e.pointerId)
    if (!was) return
    const now = { x: e.clientX, y: e.clientY }
    const other = Array.from(pointers.current).find(([id]) => id !== e.pointerId)?.[1]
    if (other) {
      const d0 = Math.hypot(was.x - other.x, was.y - other.y) || 1
      const d1 = Math.hypot(now.x - other.x, now.y - other.y)
      zoomTo(viewRef.current.s * d1 / d0, (now.x + other.x) / 2, (now.y + other.y) / 2, (now.x - was.x) / 2, (now.y - was.y) / 2)
    } else {
      if (Math.hypot(now.x - gesture.current.x, now.y - gesture.current.y) > 8) gesture.current.moved = true
      if (viewRef.current.s > 1) zoomTo(viewRef.current.s, undefined, undefined, now.x - was.x, now.y - was.y)
    }
    pointers.current.set(e.pointerId, now)
  }
  function up(e: React.PointerEvent) {
    if (!pointers.current.delete(e.pointerId) || pointers.current.size > 0) return
    setMoving(false)
    const g = gesture.current
    if (e.type === 'pointercancel' || g.pinched) return
    const dx = e.clientX - g.x, dy = e.clientY - g.y
    if (!g.moved) zoomTo(viewRef.current.s > 1 ? 1 : STEP, e.clientX, e.clientY)
    else if (viewRef.current.s === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1)
  }

  const zoomed = view.s > 1
  return createPortal(
    <div ref={root} className="viewer pdp-gallery" role="dialog" aria-modal="true" aria-label={alt} tabIndex={-1}>
      <div className="viewer-top">
        <span className="viewer-hint">{zoomed ? t('Двигайте фото, чтобы рассмотреть детали') : t('Нажмите на фото, чтобы приблизить')}</span>
        <button type="button" className="panel-close" onClick={onClose} aria-label={t('Закрыть')}>×</button>
      </div>
      <div ref={stage} className={`viewer-stage ${zoomed ? 'zoomed' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <img ref={img} key={images[index]} src={optimizeImage(images[index], { width: 1600, quality: 90 })} alt={alt} draggable={false}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`, transition: moving ? 'none' : undefined }} />
      </div>
      <div className="viewer-bar">
        {many && <button type="button" onClick={() => go(-1)} aria-label={t('Предыдущее фото')}>‹</button>}
        {many && <span>{index + 1} / {images.length}</span>}
        {many && <button type="button" onClick={() => go(1)} aria-label={t('Следующее фото')}>›</button>}
        <button type="button" onClick={() => zoomTo(view.s - 0.6)} disabled={!zoomed} aria-label={t('Отдалить')}>−</button>
        <button type="button" onClick={() => zoomTo(view.s + 0.6)} disabled={view.s >= MAX} aria-label={t('Приблизить')}>+</button>
      </div>
    </div>, document.body)
}
