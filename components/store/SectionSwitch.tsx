'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SECTIONS } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'

// Переключатель разделов «Трусики | Тапки». Показывается под шапкой на всех страницах.
// active — раздел открытого товара (на странице товара адрес не совпадает с разделом).
export default function SectionSwitch({ active }: { active?: string | null }) {
  const path = usePathname() || '/'
  const t = useT()
  return (
    <nav className="opt-switch" aria-label={t('Разделы')}>
      {SECTIONS.map(s => {
        const on = active ? active === s.key : path.startsWith(s.href)
        return (
          <Link key={s.key} href={s.href} className={`opt-switch-btn ${on ? 'on' : ''}`} aria-current={on ? 'page' : undefined}>
            {t(s.label)}
          </Link>
        )
      })}
    </nav>
  )
}
