'use client'
import { useEffect } from 'react'

// Защита фото товаров от сохранения: правая кнопка, перетаскивание, долгое нажатие.
// Вторая половина защиты — в globals.css (блок «Защита фото»).
const PHOTO_AREAS = '.card-img, .pdp-gallery, .opt-line-img'

export default function PhotoGuard() {
  useEffect(() => {
    const block = (e: Event) => {
      const el = e.target as Element | null
      if (el?.closest?.(PHOTO_AREAS)) e.preventDefault()
    }
    document.addEventListener('contextmenu', block, true)
    document.addEventListener('dragstart', block, true)
    return () => {
      document.removeEventListener('contextmenu', block, true)
      document.removeEventListener('dragstart', block, true)
    }
  }, [])
  return null
}
