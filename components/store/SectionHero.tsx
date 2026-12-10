'use client'
import Link from 'next/link'
import { useT } from '@/lib/i18n/client'
import { DEFAULT_MIN_QTY, SECTIONS } from '@/lib/wholesale'
import { SectionArt } from './SectionArt'
import { usePointer, useReducedMotion, useScrollY } from './motion'

// Шапка раздела с параллаксом: рисунок, кольца и большое слово-фон двигаются
// с разной скоростью при прокрутке и за курсором.
export default function SectionHero({ section, title, crumb, count }: { section: string; title: string; crumb?: string; count: number }) {
  const t = useT()
  const reduced = useReducedMotion()
  const scrollY = useScrollY()
  const { ref, x, y } = usePointer<HTMLDivElement>()
  const k = reduced ? 0 : 1
  const info = SECTIONS.find(s => s.key === section)!
  const other = SECTIONS.find(s => s.key !== section)!
  const L = (depth: number, sy: number, extra = '') =>
    ({ transform: `translate3d(${x * depth * k}px, ${(y * depth + scrollY * sy) * k}px, 0) ${extra}` })

  return (
    <div ref={ref} className={`opt-shero opt-shero-${section}`}>
      <span className="opt-shero-word" style={L(-12, 0.25)}>{t(info.label)}</span>
      <span className="opt-door-ring r1" style={L(20, -0.12)} />
      <span className="opt-door-ring r2" style={L(-28, 0.18)} />
      <span className="opt-shero-art" style={L(30, -0.3, `rotate(${x * 5 * k}deg)`)}><SectionArt section={section} /></span>
      <div className="opt-shero-text" style={{ transform: `translate3d(0, ${scrollY * 0.12 * k}px, 0)`, opacity: Math.max(0, 1 - scrollY / 500) }}>
        <div className="crumbs">
          <Link href="/">{t('Главная')}</Link> / {crumb ? <><Link href={info.href}>{t(info.label)}</Link> / {t(crumb)}</> : t(info.label)}
        </div>
        <h1>{t(title)} <em>{t('оптом')}</em></h1>
        <p>{count > 0 ? t('Моделей: {n}', { n: count }) + ' · ' : ''}{t('от {n} шт одной модели', { n: DEFAULT_MIN_QTY })}</p>
        <Link href={other.href} className="opt-shero-other">{t('Смотреть')} {t(other.label).toLowerCase()} →</Link>
      </div>
    </div>
  )
}
