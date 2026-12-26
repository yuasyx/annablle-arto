'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Header from '@/components/store/Header'
import Footer from '@/components/store/Footer'
import OrderLines from '@/components/store/OrderLines'
import { ONE_SIZE } from '@/lib/wholesale'
import { useCart } from '@/lib/cart'
import { useT } from '@/lib/i18n/client'
import { formatPrice, KZ_CITIES } from '@/lib/utils'
import { priceLines, whatsappLink, SECTIONS } from '@/lib/wholesale'

const COUNTRIES = ['Казахстан', 'Кыргызстан', 'Узбекистан']

const labelStyle: React.CSSProperties = { fontSize: 11, color: 'var(--ink-soft)', display: 'block', marginBottom: 6 }
const inputStyle: React.CSSProperties = {
  width: '100%', border: '1px solid var(--line)', borderRadius: 10, padding: '12px 14px', fontSize: 14,
  fontFamily: 'inherit', color: 'var(--ink)', background: 'var(--cream)', outline: 'none',
}
const legendStyle: React.CSSProperties = {
  fontFamily: 'JetBrains Mono, monospace', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase',
  color: 'var(--ink)', opacity: 0.6, marginBottom: 16, display: 'block',
}

type Done = { number: number | string; text: string }

export default function CheckoutPage() {
  const { items, clearCart } = useCart()
  const t = useT()
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState<Done | null>(null)
  const [form, setForm] = useState({
    customer_name: '', customer_phone: '', company: '',
    country: 'Казахстан', city: 'Алматы', notes: '',
  })
  useEffect(() => setMounted(true), [])

  const { lines, total, pieces, hasBelowMin } = priceLines(items)
  const priceOnRequest = lines.some(l => l.unit === 0)

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  function messageText(number: number | string) {
    const rows = lines.map(l =>
      `• ${l.product.name}, ${l.size === ONE_SIZE ? 'размер уточнить' : 'р. ' + l.size}${l.color ? ', ' + l.color : ''}: ${l.qty} шт${l.unit ? ` × ${formatPrice(l.unit)}` : ''}`)
    return [
      `Здравствуйте! Оптовая заявка №${number} с сайта podplatiem.com`,
      ...rows,
      `Всего: ${pieces} шт${total ? `, ${formatPrice(total)}` : ''}${priceOnRequest ? ' + позиции по запросу' : ''}`,
      `${form.customer_name}, ${form.customer_phone}${form.company ? ', ' + form.company : ''}`,
      `${form.city}, ${form.country}`,
      form.notes ? `Комментарий: ${form.notes}` : '',
    ].filter(Boolean).join('\n')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (hasBelowMin || items.length === 0) return
    setLoading(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: items.map(i => ({ product_id: i.product.id, size: i.size, color: i.color, qty: i.qty })),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'order')
      const text = messageText(data.order_number)
      setDone({ number: data.order_number, text })
      clearCart()
      window.scrollTo({ top: 0 })
    } catch (err: any) {
      alert(t('Не удалось отправить заявку. Напишите нам в WhatsApp, мы всё оформим.') + (err?.message && err.message !== 'order' ? `\n\n${err.message}` : ''))
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return <main><Header /><div style={{ minHeight: '60vh' }} /><Footer /></main>

  if (done) {
    return (
      <main>
        <Header />
        <div className="opt-done">
          <div className="opt-kicker">{t('Заявка №{n} принята', { n: done.number })}</div>
          <h1>{t('Спасибо!')} <em>{t('Осталось отправить заявку менеджеру')}</em></h1>
          <p>{t('Нажмите кнопку ниже: откроется WhatsApp с готовым текстом заявки. Менеджер подтвердит наличие, итоговую сумму, доставку и выставит счёт.')}</p>
          <a href={whatsappLink(done.text)} target="_blank" rel="noopener noreferrer" className="opt-wa-btn">{t('Отправить в WhatsApp')}</a>
          <pre className="opt-done-text">{done.text}</pre>
          <Link href="/" style={{ fontSize: 13, textDecoration: 'underline', color: 'var(--ink-soft)' }}>{t('Вернуться на главную')}</Link>
        </div>
        <Footer />
      </main>
    )
  }

  if (items.length === 0) {
    return (
      <main>
        <Header />
        <div className="opt-done">
          <h1>{t('Заявка пока пустая')}</h1>
          <p>{t('Выберите раздел и добавьте модели')}</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            {SECTIONS.map(s => <Link key={s.key} href={s.href} className="opt-chip">{t(s.label)}</Link>)}
          </div>
        </div>
        <Footer />
      </main>
    )
  }

  return (
    <main>
      <Header />
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 80px' }}>
        <div className="crumbs" style={{ marginBottom: 18 }}>
          <Link href="/">{t('Главная')}</Link> / {t('Оптовая заявка')}
        </div>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300, fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1.05, marginBottom: 12 }}>
          {t('Оптовая')} <em style={{ fontStyle: 'italic', color: 'var(--rose-deep)' }}>{t('заявка')}</em>
        </h1>
        <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 32, maxWidth: 640 }}>
          {t('Оплата на сайте не нужна. После отправки менеджер свяжется с вами, подтвердит наличие, сумму и доставку и выставит счёт.')}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="checkout-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
              <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend style={legendStyle}>{t('Позиции')}</legend>
                <OrderLines />
              </fieldset>

              <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend style={legendStyle}>{t('Контактные данные')}</legend>
                <div className="opt-form-grid">
                  <div>
                    <label style={labelStyle}>{t('Имя *')}</label>
                    <input name="customer_name" value={form.customer_name} onChange={handleChange} required maxLength={120} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>{t('Телефон / WhatsApp *')}</label>
                    <input name="customer_phone" value={form.customer_phone} onChange={handleChange} required maxLength={30} placeholder="+7 700 000 00 00" style={inputStyle} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>{t('Магазин / компания (необязательно)')}</label>
                    <input name="company" value={form.company} onChange={handleChange} maxLength={200} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>{t('Страна *')}</label>
                    <select name="country" value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value, city: e.target.value === 'Казахстан' ? 'Алматы' : '' }))} style={inputStyle}>
                      {COUNTRIES.map(c => <option key={c} value={c}>{t(c)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>{t('Город *')}</label>
                    {form.country === 'Казахстан' ? (
                      <select name="city" value={form.city} onChange={handleChange} style={inputStyle}>
                        {KZ_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    ) : (
                      <input name="city" value={form.city} onChange={handleChange} required maxLength={100} placeholder={form.country === 'Кыргызстан' ? 'Бишкек' : 'Ташкент'} style={inputStyle} />
                    )}
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>{t('Комментарий')}</label>
                    <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} maxLength={1000} placeholder={t('Удобное время для связи, способ доставки, вопросы...')} style={{ ...inputStyle, resize: 'vertical' }} />
                  </div>
                </div>
              </fieldset>
            </div>

            <div>
              <div style={{ background: 'rgba(255,247,243,0.6)', border: '1px solid var(--line)', borderRadius: 16, padding: 24, position: 'sticky', top: 24 }}>
                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300, fontStyle: 'italic', fontSize: 26, marginBottom: 18 }}>{t('Итого')}</h2>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--ink-soft)', marginBottom: 8 }}>
                  <span>{t('Штук')}</span><span>{pieces}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--ink-soft)', marginBottom: 8 }}>
                  <span>{t('Доставка')}</span><span>{t('рассчитает менеджер')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                  <span style={{ fontSize: 14 }}>{t('Сумма')}</span>
                  <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 26 }}>{total > 0 || !priceOnRequest ? formatPrice(total) : t('по запросу')}{total > 0 && priceOnRequest ? ' +' : ''}</span>
                </div>
                {hasBelowMin && <p className="opt-warn" style={{ marginTop: 12 }}>{t('Доберите минимальное количество по отмеченным моделям, чтобы отправить заявку.')}</p>}
                <button type="submit" disabled={loading || hasBelowMin} className="opt-primary" style={{ width: '100%', marginTop: 20 }}>
                  {loading ? t('Отправляем...') : t('Отправить заявку')}
                </button>
                <p style={{ fontSize: 11, color: 'var(--ink-soft)', marginTop: 12, lineHeight: 1.5 }}>
                  {t('Нажимая кнопку, вы соглашаетесь с')} <Link href="/privacy" style={{ textDecoration: 'underline' }}>{t('политикой конфиденциальности')}</Link>.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
      <Footer />

      <style jsx>{`
        .checkout-grid { display: grid; grid-template-columns: 1.6fr 1fr; gap: 48px; align-items: start; }
        @media (max-width: 900px) { .checkout-grid { grid-template-columns: 1fr; gap: 32px; } }
      `}</style>
    </main>
  )
}
