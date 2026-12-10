'use client'
import { useEffect, useRef, useState } from 'react'

// Небольшие хелперы анимаций. Всё отключается, если в системе включено
// «Уменьшить движение» (prefers-reduced-motion).
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(m.matches)
    const on = () => setReduced(m.matches)
    m.addEventListener?.('change', on)
    return () => m.removeEventListener?.('change', on)
  }, [])
  return reduced
}

/** Прокрутка страницы (px), обновляется раз в кадр. */
export function useScrollY() {
  const [y, setY] = useState(0)
  useEffect(() => {
    let raf = 0
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setY(window.scrollY)) }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
  return y
}

/** Положение курсора над элементом: x, y от -1 до 1. */
export function usePointer<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [p, setP] = useState({ x: 0, y: 0, on: false })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const r = el.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * 2 - 1
      const y = ((e.clientY - r.top) / r.height) * 2 - 1
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setP({ x, y, on: true }))
    }
    const leave = () => { cancelAnimationFrame(raf); setP({ x: 0, y: 0, on: false }) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf) }
  }, [])
  return { ref, ...p }
}
