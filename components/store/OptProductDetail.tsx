'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Product } from '@/lib/supabase'
import { useT } from '@/lib/i18n/client'
import { displayName } from '@/lib/utils'
import { sectionByKey } from '@/lib/wholesale'
import ProductDescription from './ProductDescription'
import ProductOrder from './ProductOrder'
import OptProductGrid from './OptProductGrid'
import CartDrawer from './CartDrawer'

export default function OptProductDetail({ product: p, related }: { product: Product; related: Product[] }) {
  const t = useT()
  const [cartOpen, setCartOpen] = useState(false)
  const info = sectionByKey(p.categories?.section)

  return (
    <>
      <div className="wrap" style={{ paddingTop: 24 }}>
        <div className="crumbs" style={{ marginBottom: 20 }}>
          <Link href="/">{t('Главная')}</Link>
          {info && <> / <Link href={info.href}>{t(info.label)}</Link></>}
          {' '}/ {displayName(p.name)}
        </div>
        <ProductOrder product={p} asPage onAdded={() => setCartOpen(true)}>
          {p.description && <ProductDescription text={p.description} />}
        </ProductOrder>
      </div>

      {related.length > 0 && (
        <section className="wrap block">
          <div className="block-head"><p>{t(info?.label || '')}</p><h2>{t('Ещё в разделе')}</h2></div>
          <OptProductGrid products={related} />
        </section>
      )}

      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </>
  )
}
