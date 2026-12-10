'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { SECTIONS } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'
import { playCurtain } from './SectionCurtain'

// Переключатель разделов «Трусики | Тапки» под шапкой на всех страницах.
// Подсветка плавно переезжает между кнопками, переход идёт через «занавес».
export default function SectionSwitch({ active }: { active?: string | null }) {
  const path = usePathname() || '/'
  const router = useRouter()
  const t = useT()
  const current = active || SECTIONS.find(s => path.startsWith(s.href))?.key || null
  const idx = SECTIONS.findIndex(s => s.key === current)

  return (
    <nav className="opt-switch" aria-label={t('Разделы')}>
      <div className={`opt-switch-track ${idx < 0 ? 'none' : ''}`} style={{ ['--idx' as any]: Math.max(idx, 0) }}>
        <span className={`opt-switch-pill ${current ? `pill-${current}` : ''}`} aria-hidden="true" />
        {SECTIONS.map(s => {
          const on = s.key === current
          return (
            <Link key={s.key} href={s.href} className={`opt-switch-btn ${on ? 'on' : ''}`} aria-current={on ? 'page' : undefined}
              onClick={e => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || (on && path === s.href)) return
                e.preventDefault()
                playCurtain(s.key, () => router.push(s.href))
              }}>
              {t(s.label)}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
