'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Product } from '@/lib/supabase'
import { artCode, defaultColorIndex, displayName, formatPrice, optimizeImage, plural, splitName } from '@/lib/utils'
import { ALL_SECTIONS, fromPrice, showInStock, whatsappLink } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'
import ProductPlaceholder from './ProductPlaceholder'
import OrderPanel from './OrderPanel'
import CartDrawer from './CartDrawer'

function OptCard({ product: p, preferColor, onOpen }: { product: Product; preferColor?: string | null; onOpen: (p: Product, colorIdx: number) => void }) {
  const t = useT()
  const colors = p.product_colors || []
  const start = () => {
    const i = preferColor ? colors.findIndex(c => c.name === preferColor) : -1
    return i >= 0 ? i : defaultColorIndex(p)
  }
  const [idx, setIdx] = useState(start)
  // Выбрали цвет в фильтре: карточка показывает фото в этом цвете
  useEffect(() => { setIdx(start()) }, [preferColor]) // eslint-disable-line react-hooks/exhaustive-deps

  const color = colors[idx]
  const img = color?.images?.[0] || p.images?.[0]
  const { title } = splitName(p.name)
  const code = artCode(p.name)
  const price = fromPrice(p)

  return (
    <article className="card opt-card">
      <Link href={`/product/${p.slug}`} className="card-link"
        onClick={e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          onOpen(p, idx)
        }}>
        <div className="card-img">
          {img
            ? <Image src={optimizeImage(img, { width: 800, quality: 90 })} alt={color ? `${displayName(p.name)}, ${color.name}` : displayName(p.name)} fill sizes="(max-width:900px) 50vw, 400px" />
            : <ProductPlaceholder section={p.categories?.section} label={t('Фото скоро')} />}
          {p.is_new ? <span className="card-tag">{t('Новинка')}</span> : p.is_featured ? <span className="card-tag">{t('Хит')}</span>
            : showInStock(p) && <span className="card-tag">{t('В наличии')}</span>}
        </div>
        {/* Сначала артикул, под ним вид изделия и цвет на фото */}
        <h3>{code ? `${t('Артикул')} ${code}` : title}</h3>
        {(code || color) && <p className="card-kind">{[code && title, color?.name].filter(Boolean).join(' · ')}</p>}
      </Link>
      <div className="card-price">
        {price > 0 ? t('опт от {p} / шт', { p: formatPrice(price) }) : t('цена по запросу')}
      </div>
      {colors.length > 0 && (
        <>
          <div className="card-swatches">
            {colors.map((c, i) => (
              <button key={c.id} type="button" onClick={() => setIdx(i)} className={`sw ${i === idx ? 'on' : ''}`} title={c.name} aria-label={c.name} aria-pressed={i === idx}>
                <i style={{ background: c.hex }} />
              </button>
            ))}
          </div>
          <div className="card-colors">{t(plural(colors.length, '{n} цвет', '{n} цвета', '{n} цветов'), { n: colors.length })}</div>
        </>
      )}
    </article>
  )
}

/** Сетка товаров. Клик по модели открывает панель заказа справа. Пустой раздел предлагает запросить прайс. */
export default function OptProductGrid({ products, sectionLabel, preferColor }: { products: Product[]; sectionLabel?: string; preferColor?: string | null }) {
  const t = useT()
  const [picked, setPicked] = useState<{ product: Product; colorIdx: number } | null>(null)
  const [cartOpen, setCartOpen] = useState(false)

  // Кнопка «назад» на телефоне закрывает панель, а не уводит из каталога
  const open = useCallback((product: Product, colorIdx: number) => {
    window.history.pushState(null, '', window.location.href)
    setPicked({ product, colorIdx })
  }, [])
  const close = useCallback(() => window.history.back(), [])
  const isOpen = !!picked
  useEffect(() => {
    if (!isOpen) return
    const onPop = () => setPicked(null)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [isOpen])

  if (!products || products.length === 0) {
    const text = t('Здравствуйте! Пришлите, пожалуйста, оптовый прайс{s}.', { s: sectionLabel ? ` (${sectionLabel.toLowerCase()})` : '' })
    return (
      <div className="opt-empty">
        <div className="opt-empty-grid" aria-hidden="true">
          {[0, 1, 2].map(i => <div key={i} className="opt-empty-card"><ProductPlaceholder section={ALL_SECTIONS.find(s => s.label === sectionLabel)?.key} label={t('Фото скоро')} /></div>)}
        </div>
        <h3>{t('Ассортимент скоро появится на сайте')}</h3>
        <p>{t('Мы готовим фото и прайс. Уже сейчас можно получить актуальный оптовый прайс у менеджера.')}</p>
        <a href={whatsappLink(text)} target="_blank" rel="noopener noreferrer" className="opt-wa-btn">
          {t('Запросить прайс в WhatsApp')}
        </a>
      </div>
    )
  }
  return (
    <>
      <div className="product-grid">
        {products.map(p => <OptCard key={p.id} product={p} preferColor={preferColor} onOpen={open} />)}
      </div>
      {picked && <OrderPanel product={picked.product} colorIdx={picked.colorIdx} onClose={close} onAdded={() => { close(); setCartOpen(true) }} />}
      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </>
  )
}
