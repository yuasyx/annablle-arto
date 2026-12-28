'use client'
import Link from 'next/link'
import { useCart } from '@/lib/cart'
import { artCode, displayName, formatPrice, optimizeImage, sizeLabel, splitName } from '@/lib/utils'
import { priceLines } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'
import ProductPlaceholder from './ProductPlaceholder'
import { ONE_SIZE } from '@/lib/wholesale'

// Позиции заявки с ценой по ступеням опта и предупреждением о минимальном заказе.
export default function OrderLines({ onNavigate }: { onNavigate?: () => void }) {
  const { items, updateQty, removeItem } = useCart()
  const t = useT()
  const { lines } = priceLines(items)
  const warned = new Set<string>()

  return (
    <div className="opt-lines">
      {lines.map(l => {
        const img = l.product.images?.[0]
        const showWarn = l.belowMin && !warned.has(l.product.id)
        if (showWarn) warned.add(l.product.id)
        return (
          <div key={`${l.product.id}-${l.size}-${l.color || ''}`} className="opt-line">
            <Link href={`/product/${l.product.slug}`} onClick={onNavigate} className="opt-line-img">
              {img ? <img src={optimizeImage(img, { width: 250, quality: 85 })} alt={displayName(l.product.name)} />
                : <ProductPlaceholder section={(l.product.categories as any)?.section} label=" " />}
            </Link>
            <div style={{ minWidth: 0 }}>
              <h4>{artCode(l.product.name) ? `${t('Артикул')} ${artCode(l.product.name)}` : l.product.name}</h4>
              <p className="opt-line-meta">
                {artCode(l.product.name) && `${splitName(l.product.name).title} · `}
                {l.size === ONE_SIZE ? t('Размер по запросу') : t('р. {s}', { s: sizeLabel(l.size) })}{l.color ? ` · ${l.color}` : ''}
                {l.unit > 0 && <> · {formatPrice(l.unit)}/{t('шт')}</>}
              </p>
              <div className="qty-stepper small">
                <button type="button" onClick={() => updateQty(l.product.id, l.size, l.qty - 1, l.color)} aria-label="−">−</button>
                <input inputMode="numeric" value={l.qty} onChange={e => updateQty(l.product.id, l.size, Number(e.target.value.replace(/\D/g, '')) || 0, l.color)} aria-label={t('Количество')} />
                <button type="button" onClick={() => updateQty(l.product.id, l.size, l.qty + 1, l.color)} aria-label="+">+</button>
              </div>
              {showWarn && (
                <p className="opt-warn">{t('Модель: {q} из {m} шт минимум', { q: l.modelQty, m: l.minQty })}</p>
              )}
            </div>
            <div className="opt-line-right">
              <span>{l.unit > 0 ? formatPrice(l.total) : t('по запросу')}</span>
              <button type="button" className="text-link" onClick={() => removeItem(l.product.id, l.size, l.color)}>{t('удалить')}</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
