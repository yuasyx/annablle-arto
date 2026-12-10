'use client'
import Link from 'next/link'
import { Product } from '@/lib/supabase'
import { SECTIONS, DEFAULT_MIN_QTY, whatsappLink } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'
import OptProductGrid from './OptProductGrid'
import WholesaleTerms from './WholesaleTerms'
import SectionDoors from './SectionDoors'
import Reveal from './Reveal'
import ScrollBand from './ScrollBand'

// Главная: сверху две большие кнопки разделов, ниже условия опта и первые модели.
export default function WholesaleHome({ trusiki, tapki }: { trusiki: Product[]; tapki: Product[] }) {
  const t = useT()
  const bySection: Record<string, Product[]> = { trusiki, tapki }
  return (
    <>
      <section className="opt-hero">
        <div className="opt-hero-head">
          <div className="opt-kicker">{t('Оптовые продажи')} · {t('от {n} шт', { n: DEFAULT_MIN_QTY })}</div>
          <h1>{t('Трусики и тапки')} <em>{t('оптом')}</em></h1>
          <p>{t('Выберите раздел, соберите заявку, менеджер свяжется с вами в WhatsApp.')}</p>
        </div>
        <SectionDoors />
      </section>

      <ScrollBand />

      <section style={{ paddingTop: 0 }}>
        <Reveal><WholesaleTerms /></Reveal>
      </section>

      {SECTIONS.filter(s => bySection[s.key].length > 0).map(s => (
        <section key={s.key}>
          <div className="section-head">
            <h2>{t(s.label)} <em>{t('оптом')}</em></h2>
            <Link href={s.href} style={{ fontSize: 12, color: 'var(--rose-deep)', textDecoration: 'underline' }}>{t('Все модели')}</Link>
          </div>
          <Reveal><OptProductGrid products={bySection[s.key]} sectionLabel={s.label} /></Reveal>
        </section>
      ))}

      <Reveal as="section" className="opt-cta-band">
        <h2>{t('Нужен прайс или образцы?')}</h2>
        <p>{t('Напишите менеджеру: пришлём актуальный прайс, наличие по размерам и условия доставки.')}</p>
        <a href={whatsappLink(t('Здравствуйте! Интересует опт: трусики / тапки. Пришлите, пожалуйста, прайс.'))} target="_blank" rel="noopener noreferrer" className="opt-wa-btn">
          {t('Написать в WhatsApp')}
        </a>
      </Reveal>
    </>
  )
}
