'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { SECTIONS } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'
import { SectionArt } from './SectionArt'
import { playCurtain } from './SectionCurtain'
import { usePointer, useReducedMotion, useScrollY } from './motion'

// Две большие «двери» на главной. Курсор двигает слои с разной глубиной (параллакс),
// при наведении дверь расширяется, при прокрутке рисунки плывут с разной скоростью.
export default function SectionDoors() {
  const t = useT()
  const router = useRouter()
  const reduced = useReducedMotion()
  const scrollY = useScrollY()
  const { ref, x, y } = usePointer<HTMLDivElement>()
  const [hover, setHover] = useState<string | null>(null)
  const k = reduced ? 0 : 1

  return (
    <div ref={ref} className={`opt-doors ${hover ? `hover-${hover}` : ''}`}>
      {SECTIONS.map((s, i) => {
        const side = i === 0 ? -1 : 1
        const layer = (depth: number, extra = '') =>
          ({ transform: `translate3d(${x * depth * k}px, ${(y * depth + scrollY * depth * 0.02 * side) * k}px, 0) ${extra}` })
        return (
          <Link key={s.key} href={s.href} className={`opt-door opt-door-${s.key}`}
            onMouseEnter={() => setHover(s.key)} onMouseLeave={() => setHover(null)}
            onClick={e => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return
              e.preventDefault()
              playCurtain(s.key, () => router.push(s.href))
            }}>
            <span className="opt-door-bg" style={layer(-10, 'scale(1.08)')} />
            <span className="opt-door-ring r1" style={layer(18)} />
            <span className="opt-door-ring r2" style={layer(-26)} />
            <span className="opt-door-art" style={layer(34, `rotate(${(x * 4 - side * 6) * k}deg)`)}>
              <SectionArt section={s.key} />
            </span>
            <span className="opt-door-ghost" style={layer(-14)}>{t(s.label)}</span>
            <span className="opt-door-text">
              <span className="opt-door-num">0{i + 1}</span>
              <span className="opt-door-title">{t(s.label)}</span>
              <span className="opt-door-sub">{t(s.tagline)}</span>
              <span className="opt-door-cta">
                {t('Открыть каталог')}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </span>
          </Link>
        )
      })}
    </div>
  )
}
