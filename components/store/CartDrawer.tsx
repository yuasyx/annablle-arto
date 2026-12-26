'use client'
import Link from 'next/link'
import { useCart } from '@/lib/cart'
import { formatPrice } from '@/lib/utils'
import { priceLines, SECTIONS } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'
import OrderLines from './OrderLines'
import SidePanel from './SidePanel'

export default function CartDrawer({ onClose }: { onClose: () => void }) {
  const items = useCart(s => s.items)
  const t = useT()
  const { total, pieces, hasBelowMin, lines } = priceLines(items)
  const priceOnRequest = lines.some(l => l.unit === 0)

  return (
    <SidePanel title={<>{t('Заявка')} · {pieces} {t('шт')}</>} className="cart" onClose={onClose}>
      <div className="panel-body">
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '70px 10px' }}>
            <h4 style={{ fontSize: 16, fontWeight: 500 }}>{t('Заявка пока пустая')}</h4>
            <p style={{ color: 'var(--ink-soft)', margin: '6px 0 20px' }}>{t('Выберите раздел и добавьте модели')}</p>
            <div className="opt-chips" style={{ justifyContent: 'center' }}>
              {SECTIONS.map(s => <Link key={s.key} href={s.href} onClick={onClose} className="opt-chip">{t(s.label)}</Link>)}
            </div>
          </div>
        ) : <OrderLines onNavigate={onClose} />}
      </div>

      {items.length > 0 && (
        <div className="panel-foot">
          <div className="total">
            <span>{t('Итого')}</span><b>{total > 0 || !priceOnRequest ? formatPrice(total) : t('по запросу')}{total > 0 && priceOnRequest ? ' +' : ''}</b>
          </div>
          <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{t('Доставка рассчитывается менеджером после заявки.')}</p>
          {hasBelowMin && <p className="opt-warn" style={{ marginTop: 0 }}>{t('Доберите минимальное количество по отмеченным моделям, чтобы отправить заявку.')}</p>}
          <Link href="/checkout" onClick={e => { if (hasBelowMin) e.preventDefault(); else onClose() }} className={`opt-primary ${hasBelowMin ? 'disabled' : ''}`} aria-disabled={hasBelowMin}>
            {t('Оформить заявку')}
          </Link>
        </div>
      )}
    </SidePanel>
  )
}
