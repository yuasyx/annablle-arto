'use client'
import { useCart } from '@/lib/cart'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import CartDrawer from './CartDrawer'
import BrandLogo from './BrandLogo'
import SectionSwitch from './SectionSwitch'
import SectionCurtain from './SectionCurtain'
import { useLang } from '@/lib/i18n/client'
import { LANGS } from '@/lib/i18n'
import { DEFAULT_MIN_QTY, MANAGER_WHATSAPP_PRETTY, whatsappLink } from '@/lib/wholesale'

const MARQUEE = [
  'Оптовые продажи от {n} шт',
  'Цена ниже от 20 шт одной модели',
  'Доставка по Казахстану, в Кыргызстан и Узбекистан',
  'Заявка менеджеру в WhatsApp',
]

export default function Header({ section }: { section?: string | null }) {
  const totalItems = useCart(s => s.totalItems())
  const [mounted, setMounted] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const { lang, t, setLang } = useLang()

  useEffect(() => setMounted(true), [])

  return (
    <>
      <header className="nav">
        <div className="nav-left-wrap">
          <span className="opt-badge">{t('Опт')}</span>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="opt-phone">
            WhatsApp {MANAGER_WHATSAPP_PRETTY}
          </a>
        </div>

        <Link href="/" className="brand" aria-label="POD PLATIEM — на главную">
          <BrandLogo />
        </Link>

        <div className="nav-right">
          <select className="lang-select" value={lang} onChange={e => setLang(e.target.value as any)} aria-label={t('Язык')}>
            {LANGS.map(l => <option key={l.code} value={l.code}>{l.short}</option>)}
          </select>
          <button onClick={() => setCartOpen(true)} className="cart-btn" type="button">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <span className="cart-btn-label">{t('Заявка')}</span>
            {mounted && totalItems > 0 && (
              <span style={{ background:'var(--rose)', color:'var(--ink)', fontSize:10, minWidth:18, height:18, padding:'0 4px', borderRadius:999, display:'grid', placeItems:'center', fontFamily:'JetBrains Mono,monospace', fontWeight:500 }}>
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      <SectionSwitch active={section} />

      <div className="marquee">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => <span key={i}>{t(m, { n: DEFAULT_MIN_QTY })}</span>)}
        </div>
      </div>

      <SectionCurtain />
      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </>
  )
}
