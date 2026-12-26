'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCart } from '@/lib/cart'
import { useLang } from '@/lib/i18n/client'
import { LANGS } from '@/lib/i18n'
import { DEFAULT_MIN_QTY, SECTIONS, whatsappLink } from '@/lib/wholesale'
import CartDrawer from './CartDrawer'
import ThemeToggle from './ThemeToggle'

export default function Header({ section }: { section?: string | null }) {
  const totalItems = useCart(s => s.totalItems())
  const [mounted, setMounted] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const { lang, t, setLang } = useLang()
  const path = usePathname() || '/'

  useEffect(() => setMounted(true), [])

  // Блоки «Условия» и «Как заказать» есть на главной и в разделах; с других страниц ведём на главную
  const base = path === '/' || SECTIONS.some(s => s.href === path) ? '' : '/'

  return (
    <>
      <div className="strip">
        {t('Опт от {n} шт', { n: DEFAULT_MIN_QTY })} · <span className="strip-geo">{t('Казахстан · Кыргызстан · Узбекистан')} · </span><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      </div>
      <header className="nav">
        <div className="wrap">
          <div className="nav-row">
            <div>
              <div className="nav-langs" role="group" aria-label={t('Язык')}>
                {LANGS.map(l => (
                  <button key={l.code} type="button" onClick={() => setLang(l.code)} title={l.name} aria-pressed={l.code === lang}
                    className={`nav-lang ${l.code === lang ? 'on' : ''}`}>{l.short}</button>
                ))}
              </div>
              <select className="lang-select" value={lang} onChange={e => setLang(e.target.value as any)} aria-label={t('Язык')}>
                {LANGS.map(l => <option key={l.code} value={l.code}>{l.short}</option>)}
              </select>
            </div>
            <Link href="/" className="brand">Pod Platiem</Link>
            <div className="nav-right">
              <ThemeToggle />
              <button onClick={() => setCartOpen(true)} className="cart-btn" type="button" aria-label={t('Открыть заявку')}>
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
                <span className="cart-btn-label">{t('Заявка')}</span>
                <span className="cart-count">{mounted ? totalItems : 0}</span>
              </button>
            </div>
          </div>
          <nav className="nav-menu" aria-label={t('Разделы')}>
            {SECTIONS.map(s => {
              const on = (section || '') === s.key
              return <Link key={s.key} href={s.href} className={`nav-link ${on ? 'on' : ''}`} aria-current={on ? 'page' : undefined}>{t(s.label)}</Link>
            })}
            <a href={`${base}#terms`} className="nav-link">{t('Условия')}</a>
            <a href={`${base}#how`} className="nav-link">{t('Как заказать')}</a>
          </nav>
        </div>
      </header>
      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </>
  )
}
