'use client'
import Link from 'next/link'
import { Product } from '@/lib/supabase'
import { useT } from '@/lib/i18n/client'
import SidePanel from './SidePanel'
import ProductOrder from './ProductOrder'

export default function OrderPanel({ product, colorIdx, onClose, onAdded }: { product: Product; colorIdx: number; onClose: () => void; onAdded: () => void }) {
  const t = useT()
  return (
    <SidePanel title={t('Выберите количество')} onClose={onClose}>
      <div className="panel-body">
        <ProductOrder product={product} initialColor={colorIdx} onAdded={onAdded}>
          <p className="pdp-after"><Link href={`/product/${product.slug}`} className="text-link">{t('Страница модели')}</Link></p>
        </ProductOrder>
      </div>
    </SidePanel>
  )
}
