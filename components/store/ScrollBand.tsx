'use client'
import { useT } from '@/lib/i18n/client'
import { SECTIONS } from '@/lib/wholesale'
import { useReducedMotion, useScrollY } from './motion'

// Бегущая строка, которая едет вместе с прокруткой (в две стороны в два ряда).
export default function ScrollBand() {
  const t = useT()
  const y = useScrollY()
  const reduced = useReducedMotion()
  const shift = reduced ? 0 : y * 0.35
  const words = Array.from({ length: 8 }, (_, i) => t(SECTIONS[i % 2].label))
  return (
    <div className="opt-band" aria-hidden="true">
      <div className="opt-band-row" style={{ transform: `translate3d(${-200 + shift * -1}px,0,0)` }}>
        {words.map((w, i) => <span key={i}>{w}<i>✦</i></span>)}
      </div>
      <div className="opt-band-row alt" style={{ transform: `translate3d(${-600 + shift}px,0,0)` }}>
        {words.map((w, i) => <span key={i}>{t('оптом')}<i>·</i>{w}<i>✦</i></span>)}
      </div>
    </div>
  )
}
