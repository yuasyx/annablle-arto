'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Product } from '@/lib/supabase'
import { formatPrice, optimizeImage } from '@/lib/utils'
import { useCart } from '@/lib/cart'
import { useT } from '@/lib/i18n/client'
import { minQty, unitPrice, sectionByKey, SALES_MODE, ONE_SIZE } from '@/lib/wholesale'
import ProductDescription from './ProductDescription'
import ProductPlaceholder from './ProductPlaceholder'
import OptProductGrid, { TierPrices } from './OptProductGrid'
import CartDrawer from './CartDrawer'

type ColorRow = { id: string; name: string; hex: string; images: string[]; sort_order: number }



const LETTERS = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL', '5XL']
function sortSizes(arr: string[]) {
  return Array.from(new Set(arr.map(s => String(s).trim()).filter(Boolean))).sort((a, b) => {
    const la = LETTERS.indexOf(a.toUpperCase()), lb = LETTERS.indexOf(b.toUpperCase())
    if (la >= 0 && lb >= 0) return la - lb
    const na = parseFloat(a), nb = parseFloat(b)
    if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb
    return a.localeCompare(b, 'ru')
  })
}

export default function OptProductDetail({ product: p, colors, related }: { product: Product; colors: ColorRow[]; related: Product[] }) {
  const t = useT()
  const { items, addItem } = useCart()
  const [colorIdx, setColorIdx] = useState(0)
  const [activeImg, setActiveImg] = useState(0)
  const [qty, setQty] = useState<Record<string, number>>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [error, setError] = useState('')
  const color = colors[colorIdx] || null
  const section = (p.categories as any)?.section
  const info = sectionByKey(section)
  const min = minQty(p)

  const sizes = useMemo(() => {
    const vs = (p.product_variants || []).filter(v => !color || !v.color || v.color === color.name)
    const list = sortSizes(vs.map(v => v.size))
    return list.length ? list : [ONE_SIZE]
  }, [p.product_variants, color])

  const images = color?.images?.length ? color.images : p.images || []

  const inCart = items.filter(i => i.product.id === p.id).reduce((s, i) => s + i.qty, 0)
  const picked = Object.values(qty).reduce((s, n) => s + (n || 0), 0)
  const modelQty = inCart + picked
  const unit = unitPrice(p, Math.max(modelQty, 1))

  function pickColor(i: number) { setColorIdx(i); setActiveImg(0); setQty({}) }
  function setSizeQty(size: string, n: number) {
    setError('')
    setQty(q => ({ ...q, [size]: Math.max(0, Math.min(9999, Math.round(n) || 0)) }))
  }

  function handleAdd() {
    if (picked === 0) { setError(t('Укажите количество хотя бы для одного размера')); return }
    for (const [size, n] of Object.entries(qty)) if (n > 0) addItem(p, size, color?.name || null, n)
    setQty({})
    setCartOpen(true)
  }

  // Быстро добавить минимальную партию: поровну по размерам
  function fillMin() {
    const need = Math.max(min - inCart, 0) || min
    const per = Math.floor(need / sizes.length)
    let rest = need - per * sizes.length
    const next: Record<string, number> = {}
    for (const s of sizes) { next[s] = per + (rest > 0 ? 1 : 0); if (rest > 0) rest-- }
    setError('')
    setQty(next)
  }

  return (
    <>
      <div className="catalog-head">
        <div className="crumbs">
          <Link href="/">{t('Главная')}</Link>
          {info && <> / <Link href={info.href}>{t(info.label)}</Link></>}
          {' '}/ {p.name}
        </div>
      </div>

      <div className="pdp">
        <div className="pdp-gallery">
          <div className="thumbs">
            {images.slice(0, 5).map((img, i) => (
              <div key={i} className={`thumb ${activeImg === i ? 'active' : ''}`} onClick={() => setActiveImg(i)} style={{ position: 'relative', overflow: 'hidden', background: '#fff' }}>
                <Image src={optimizeImage(img, { width: 250, quality: 85 })} alt={`${p.name} ${i + 1}`} fill sizes="90px" style={{ objectFit: 'cover' }} />
              </div>
            ))}
          </div>
          <div className="pdp-main" style={{ position: 'relative', overflow: 'hidden', background: images[activeImg] ? '#fff' : undefined }}>
            {images[activeImg] ? (
              <Image src={optimizeImage(images[activeImg], { width: 1600, quality: 90 })} alt={p.name} fill priority sizes="(max-width:900px) 100vw, 640px" style={{ objectFit: 'cover' }} />
            ) : (
              <ProductPlaceholder section={section} label={t('Фото скоро')} />
            )}
          </div>
        </div>

        <div className="pdp-info">
          <div className="pdp-cat">{t((p.categories as any)?.name || '')} · {t('опт')}</div>
          <h1>{p.name}</h1>

          <div className="pdp-row">
            <div className="head"><span>{t('Цена за штуку')}</span></div>
            <TierPrices product={p} />
            {SALES_MODE === 'wholesale' && (
              <p className="opt-note">{t('Минимальный заказ модели: {n} шт. Размеры и цвета можно смешивать.', { n: min })}</p>
            )}
          </div>

          {colors.length > 0 && (
            <div className="pdp-row">
              <div className="head"><span>{t('Цвет: {c}', { c: color?.name || '—' })}</span></div>
              <div className="color-row">
                {colors.map((c, i) => (
                  <button key={c.id} onClick={() => pickColor(i)} className={`color-swatch ${i === colorIdx ? 'on' : ''}`}
                    style={{ background: c.hex }} title={c.name} aria-label={c.name} type="button" />
                ))}
              </div>
            </div>
          )}

          <div className="pdp-row">
            <div className="head">
              <span>{t('Количество по размерам')}</span>
              <button type="button" onClick={fillMin} className="opt-link-btn">{t('Заполнить минимум ({n} шт)', { n: min })}</button>
            </div>
            <div className="opt-qty-grid" style={sizes[0] === ONE_SIZE ? { gridTemplateColumns: '1fr' } : undefined}>
              {sizes.map(s => (
                <div key={s} className={`opt-qty-row ${qty[s] ? 'on' : ''}`}>
                  <span className="opt-qty-size">{s === ONE_SIZE ? t('Размер по запросу') : s}</span>
                  <div className="qty-stepper">
                    <button type="button" onClick={() => setSizeQty(s, (qty[s] || 0) - 1)} aria-label="−">−</button>
                    <input inputMode="numeric" value={qty[s] || ''} placeholder="0" onChange={e => setSizeQty(s, Number(e.target.value.replace(/\D/g, '')))} aria-label={t('Количество, размер {s}', { s })} />
                    <button type="button" onClick={() => setSizeQty(s, (qty[s] || 0) + 1)} aria-label="+">+</button>
                  </div>
                </div>
              ))}
            </div>
            {error && <p style={{ color: '#c0392b', fontSize: 12, marginTop: 8 }}>{error}</p>}
          </div>

          <div className="opt-sum">
            <div>
              <span>{t('Выбрано')}: <b>{picked} {t('шт')}</b>{inCart > 0 && <> · {t('уже в заявке')}: <b>{inCart} {t('шт')}</b></>}</span>
              {unit > 0 && <span>{t('Цена за штуку')}: <b>{formatPrice(unit)}</b></span>}
            </div>
            {unit > 0 && picked > 0 && <div className="opt-sum-total">{formatPrice(unit * picked)}</div>}
          </div>
          {modelQty > 0 && modelQty < min && (
            <p className="opt-warn">{t('До минимального заказа не хватает {n} шт', { n: min - modelQty })}</p>
          )}

          <div className="pdp-cta">
            <button type="button" onClick={handleAdd} className="opt-primary">
              {t('Добавить в заявку')}
            </button>
            <button type="button" onClick={() => setCartOpen(true)} className="opt-icon-btn" aria-label={t('Открыть заявку')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
            </button>
          </div>

          {p.description && <ProductDescription text={p.description} />}
        </div>
      </div>

      {related.length > 0 && (
        <section>
          <div className="section-head"><h2>{t('Ещё в разделе')} <em>{t(info?.label || '')}</em></h2></div>
          <OptProductGrid products={related} />
        </section>
      )}

      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </>
  )
}
