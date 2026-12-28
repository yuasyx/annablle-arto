'use client'
import { ReactNode, useMemo, useState } from 'react'
import Image from 'next/image'
import { Product } from '@/lib/supabase'
import { artCode, defaultColorIndex, displayName, formatPrice, optimizeImage, sizeLabel, splitName } from '@/lib/utils'
import { useCart } from '@/lib/cart'
import { useT } from '@/lib/i18n/client'
import { showInStock, minQty, productTiers, unitPrice, SALES_MODE, ONE_SIZE } from '@/lib/wholesale'
import ProductPlaceholder from './ProductPlaceholder'
import ZoomPhoto from './ZoomPhoto'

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

const sum = (q: Record<string, number> | undefined) => Object.values(q || {}).reduce((s, n) => s + n, 0)

// Фото, цвета, количество по размерам и кнопка заявки. Общий блок для страницы
// товара и панели в каталоге. Количество помнится по каждому цвету отдельно,
// поэтому несколько цветов можно набрать и добавить одним нажатием.
export default function ProductOrder({ product: p, initialColor, asPage = false, onAdded, children }: {
  product: Product; initialColor?: number; asPage?: boolean; onAdded: () => void; children?: ReactNode
}) {
  const t = useT()
  const { items, addItem } = useCart()
  const colors = p.product_colors || []
  const [colorIdx, setColorIdx] = useState(initialColor ?? defaultColorIndex(p))
  const [activeImg, setActiveImg] = useState(0)
  const [picks, setPicks] = useState<Record<string, Record<string, number>>>({})
  const [error, setError] = useState('')

  const color = colors[colorIdx] || null
  const key = color?.name || ''
  const qty = picks[key] || {}
  const min = minQty(p)
  const tiers = productTiers(p)
  const { title } = splitName(p.name)
  const code = artCode(p.name)
  const images = color?.images?.length ? color.images : p.images || []
  const step = (d: number) => setActiveImg((activeImg + d + images.length) % images.length)

  const sizes = useMemo(() => {
    const vs = (p.product_variants || []).filter(v => !color || !v.color || v.color === color.name)
    const list = sortSizes(vs.map(v => v.size))
    return list.length ? list : [ONE_SIZE]
  }, [p.product_variants, color])
  const oneSize = sizes[0] === ONE_SIZE

  const inCart = items.filter(i => i.product.id === p.id).reduce((s, i) => s + i.qty, 0)
  const pickedColor = sum(qty)
  const picked = Object.values(picks).reduce((s, q) => s + sum(q), 0)
  const modelQty = inCart + picked
  const unit = unitPrice(p, Math.max(modelQty, 1))

  function setSizes(next: Record<string, number>) { setError(''); setPicks(all => ({ ...all, [key]: next })) }
  function setSizeQty(size: string, n: number) { setSizes({ ...qty, [size]: Math.max(0, Math.min(9999, Math.round(n) || 0)) }) }
  const parse = (v: string) => Number(v.replace(/\D/g, ''))

  // Разложить количество поровну по размерам
  function fill(total: number) {
    const per = Math.floor(total / sizes.length)
    const rest = total - per * sizes.length
    setSizes(Object.fromEntries(sizes.map((s, i) => [s, per + (i < rest ? 1 : 0)])))
  }

  function handleAdd() {
    if (picked === 0) { setError(t('Укажите количество')); return }
    for (const [name, sizesQty] of Object.entries(picks)) {
      const c = colors.find(x => x.name === name)
      // В заявке показываем фото выбранного цвета, а полный список цветов не храним
      const { product_colors, ...rest } = p
      const line: Product = { ...rest, images: c?.images?.length ? c.images : p.images }
      for (const [size, n] of Object.entries(sizesQty)) if (n > 0) addItem(line, size, name || null, n)
    }
    setPicks({})
    onAdded()
  }

  const Title = asPage ? 'h1' : 'h2'
  return (
    <div className="pdp">
      <div className="pdp-gallery">
        <div className="pdp-main">
          {images[activeImg]
            ? <ZoomPhoto key={images[activeImg]} onSwipe={step}>
                <Image src={optimizeImage(images[activeImg], { width: 1600, quality: 90 })} alt={color ? `${displayName(p.name)}, ${color.name}` : displayName(p.name)} fill priority sizes="(max-width:900px) 100vw, 640px" />
              </ZoomPhoto>
            : <ProductPlaceholder section={p.categories?.section} label={t('Фото скоро')} />}
          {images.length > 1 && (
            <>
              <button type="button" className="pdp-arrow prev" onClick={() => step(-1)} aria-label={t('Предыдущее фото')}>‹</button>
              <button type="button" className="pdp-arrow next" onClick={() => step(1)} aria-label={t('Следующее фото')}>›</button>
            </>
          )}
        </div>
        {images.length > 1 && (
          <div className="thumbs">
            {images.slice(0, 5).map((img, i) => (
              <button key={img} type="button" className={`thumb ${activeImg === i ? 'active' : ''}`} onClick={() => setActiveImg(i)} aria-label={t('Фото {n}', { n: i + 1 })}>
                <Image src={optimizeImage(img, { width: 250, quality: 85 })} alt="" fill sizes="72px" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pdp-info">
        <Title>{code ? `${t('Артикул')} ${code}` : title}</Title>
        {(code || color) && <div className="pdp-art">{[code && title, color?.name].filter(Boolean).join(' · ')}</div>}
        {showInStock(p) && <div className="pdp-stock">{t('В наличии')}</div>}

        <div className="pdp-price">
          {tiers.length === 0 ? t('Цена по запросу') : (
            <div className="opt-tiers">
              {tiers.map(tier => <div key={tier.key} className="opt-tier">{formatPrice(tier.price)} <small>{t('за штуку')}, {t('от {n} шт', { n: tier.min })}</small></div>)}
            </div>
          )}
        </div>
        {SALES_MODE === 'wholesale' && <p className="opt-note">{t('Минимум {n} шт модели, цвета и размеры можно смешивать.', { n: min })}</p>}

        {colors.length > 0 && (
          <div className="pdp-row">
            <div className="pdp-label">{t('Цвет')}: <b>{color?.name}</b></div>
            <div className="color-row">
              {colors.map((c, i) => (
                <button key={c.id} type="button" onClick={() => { setColorIdx(i); setActiveImg(0) }} className={`sw big ${i === colorIdx ? 'on' : ''}`} title={c.name} aria-label={c.name} aria-pressed={i === colorIdx}>
                  <i style={{ background: c.hex }} />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pdp-row">
          <div className="pdp-label">{oneSize ? t('Количество, шт') : t('Количество по размерам')}</div>
          {oneSize ? (
            <>
              <div className="qty-stepper">
                <button type="button" onClick={() => setSizeQty(ONE_SIZE, (qty[ONE_SIZE] || 0) - 1)} aria-label={t('Меньше')}>−</button>
                <input inputMode="numeric" value={qty[ONE_SIZE] || ''} placeholder="0" onChange={e => setSizeQty(ONE_SIZE, parse(e.target.value))} aria-label={t('Количество, шт')} />
                <button type="button" onClick={() => setSizeQty(ONE_SIZE, (qty[ONE_SIZE] || 0) + 1)} aria-label={t('Больше')}>+</button>
              </div>
              <p className="opt-note">{t('Размеры уточнит менеджер.')}</p>
            </>
          ) : (
            <div className="size-grid">
              {sizes.map(s => (
                <label key={s} className={`size-box ${qty[s] ? 'on' : ''}`}>
                  <span>{sizeLabel(s)}</span>
                  <input inputMode="numeric" value={qty[s] || ''} placeholder="0" onChange={e => setSizeQty(s, parse(e.target.value))} aria-label={t('Количество, размер {s}', { s: sizeLabel(s) })} />
                </label>
              ))}
            </div>
          )}
          <div className="quick-fill">
            {[min, min * 2].map(n => <button key={n} type="button" className="opt-chip" onClick={() => fill(n)}>{n} {t('шт')}</button>)}
            {pickedColor > 0 && <button type="button" className="opt-chip" onClick={() => setSizes({})}>{t('Очистить')}</button>}
          </div>
        </div>

        <div className="opt-sum">
          <div><span>{color ? t('Этого цвета') : t('Выбрано')}</span><b>{pickedColor} {t('шт')}</b></div>
          {modelQty !== pickedColor && <div className="sub"><span>{t('Всего этой модели в заявке')}</span><span>{modelQty} {t('шт')}</span></div>}
          {unit > 0 && picked > 0 && <div><span>{t('Сумма')}</span><b>{formatPrice(unit * picked)}</b></div>}
        </div>
        {modelQty > 0 && modelQty < min && <p className="opt-warn" style={{ margin: '0 0 12px' }}>{t('До минимального заказа не хватает {n} шт', { n: min - modelQty })}</p>}
        {error && <p className="opt-warn" role="alert" style={{ margin: '0 0 12px' }}>{error}</p>}
        <button type="button" onClick={handleAdd} className="opt-primary">{t('Добавить в заявку')}</button>
        {children}
      </div>
    </div>
  )
}
