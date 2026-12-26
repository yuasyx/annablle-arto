'use client'
import { useT } from '@/lib/i18n/client'
import { DEFAULT_MIN_QTY } from '@/lib/wholesale'

// Условия опта и порядок заказа: на главной и внизу разделов.
export default function WholesaleTerms() {
  const t = useT()
  const terms = [
    [t('Минимальный заказ'), t('от {n} шт', { n: DEFAULT_MIN_QTY }), t('одной модели, размеры можно смешивать')],
    [t('Цена ниже'), t('от {n} шт', { n: 20 }), t('чем больше штук модели, тем ниже цена за штуку')],
    [t('Доставка'), 'KZ · KG · UZ', t('по Казахстану, в Кыргызстан и Узбекистан')],
  ]
  const steps = [
    [t('Соберите заявку'), t('Выберите модели и цвета, укажите количество. Оплата на сайте не нужна.')],
    [t('Отправьте менеджеру'), t('Оставьте контакты, и заявка откроется готовым сообщением в WhatsApp.')],
    [t('Согласуем условия'), t('Менеджер подтвердит наличие, сумму и доставку и выставит счёт.')],
  ]
  return (
    <>
      <section className="wrap block" id="terms">
        <div className="block-head"><p>{t('Условия')}</p><h2>{t('Чем больше штук, тем ниже цена')}</h2></div>
        <div className="opt-terms">
          {terms.map(([k, v, sub]) => <div key={k} className="opt-term"><span>{k}</span><b>{v}</b><p>{sub}</p></div>)}
        </div>
      </section>
      <section className="wrap block" id="how">
        <div className="block-head"><p>{t('Как заказать')}</p><h2>{t('Три простых шага')}</h2></div>
        <ol className="steps">
          {steps.map(([title, sub], i) => <li key={title}><span>0{i + 1}</span><b>{title}</b><p>{sub}</p></li>)}
        </ol>
      </section>
    </>
  )
}
