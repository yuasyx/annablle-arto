'use client'
import Link from 'next/link'
import Image from 'next/image'
import { Product } from '@/lib/supabase'
import { formatPrice, optimizeImage } from '@/lib/utils'
import { productTiers, minQty, SALES_MODE, whatsappLink } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'
import ProductPlaceholder from './ProductPlaceholder'

export function TierPrices({ product, compact = false }: { product: Product; compact?: boolean }) {
  const t = useT()
  const tiers = productTiers(product)
  if (tiers.length === 0) return <div className="opt-tiers-empty">{t('Цена по запросу')}</div>
  return (
    <div className={`opt-tiers ${compact ? 'compact' : ''}`}>
      {tiers.map(tier => (
        <div key={tier.key} className="opt-tier">
          <span>{t(tier.label)}</span>
          <b>{formatPrice(tier.price)}</b>
        </div>
      ))}
    </div>
  )
}

function OptCard({ product }: { product: Product }) {
  const t = useT()
  const img = product.images?.[0]
  const section = (product.categories as any)?.section
  const sizes = Array.from(new Set((product.product_variants || []).map(v => v.size))).slice(0, 6)
  return (
    <Link href={`/product/${product.slug}`} className="card opt-card">
      <div className="card-img" style={{ background: img ? '#fff' : undefined }}>
        {img ? (
          <div className="card-img-inner">
            <Image src={optimizeImage(img, { width: 800, quality: 90 })} alt={product.name} fill
              sizes="(max-width:640px) 50vw, (max-width:900px) 33vw, 25vw" style={{ objectFit: 'cover' }} />
          </div>
        ) : (
          <ProductPlaceholder section={section} label={t('Фото скоро')} />
        )}
        {product.is_new && <span className="card-tag">{t('Новинка')}</span>}
      </div>
      <div className="opt-card-info">
        <h4>{product.name}</h4>
        <div className="opt-card-cat">{t((product.categories as any)?.name || '')}</div>
        <TierPrices product={product} compact />
        {SALES_MODE === 'wholesale' && (
          <div className="opt-card-min">{t('Мин. заказ: {n} шт', { n: minQty(product) })}</div>
        )}
        {sizes.length > 0 && (
          <div className="card-sizes" style={{ padding: 0, marginTop: 8 }}>
            {sizes.map(s => <span key={s} className="size-chip">{s}</span>)}
          </div>
        )}
      </div>
    </Link>
  )
}

/** Сетка товаров раздела. Пустой раздел предлагает запросить прайс. */
export default function OptProductGrid({ products, sectionLabel }: { products: Product[]; sectionLabel?: string }) {
  const t = useT()
  if (!products || products.length === 0) {
    const text = t('Здравствуйте! Пришлите, пожалуйста, оптовый прайс{s}.', { s: sectionLabel ? ` (${sectionLabel.toLowerCase()})` : '' })
    return (
      <div className="opt-empty">
        <div className="opt-empty-grid" aria-hidden="true">
          {[0, 1, 2, 3].map(i => <div key={i} className="opt-empty-card"><ProductPlaceholder section={sectionLabel === 'Тапки' ? 'tapki' : 'trusiki'} /></div>)}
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
    <div className="product-grid">
      {products.map(p => <OptCard key={p.id} product={p} />)}
    </div>
  )
}
