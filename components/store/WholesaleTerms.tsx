'use client'
import { useT } from '@/lib/i18n/client'
import { DEFAULT_MIN_QTY } from '@/lib/wholesale'

// Короткие условия опта: используются на главной и в разделах.
export default function WholesaleTerms() {
  const t = useT()
  const items = [
    ['01', t('Заказ от {n} шт', { n: DEFAULT_MIN_QTY }), t('одной модели, размеры можно смешивать')],
    ['02', t('Цена ниже от 20 шт'), t('чем больше штук модели, тем ниже цена за штуку')],
    ['03', t('Заявка без оплаты на сайте'), t('менеджер подтвердит наличие, сумму и счёт в WhatsApp')],
    ['04', t('Доставка'), t('по Казахстану, в Кыргызстан и Узбекистан')],
  ]
  return (
    <div className="opt-terms">
      {items.map(([n, title, sub]) => (
        <div key={n} className="opt-term">
          <span className="opt-term-n">{n}</span>
          <h6>{title}</h6>
          <p>{sub}</p>
        </div>
      ))}
    </div>
  )
}
