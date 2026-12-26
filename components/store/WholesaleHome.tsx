'use client'
import Link from 'next/link'
import { Product } from '@/lib/supabase'
import { SECTIONS, whatsappLink } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'
import OptProductGrid from './OptProductGrid'
import WholesaleTerms from './WholesaleTerms'
import { SectionArt } from './SectionArt'

// Главная: два раздела, первые модели, условия опта.
export default function WholesaleHome({ trusiki, tapki }: { trusiki: Product[]; tapki: Product[] }) {
  const t = useT()
  const bySection: Record<string, Product[]> = { trusiki, tapki }
  return (
    <>
      <div className="page-head">
        <h1>{t('Трусики и тапки')} {t('оптом')}</h1>
        <p>{t('Выберите раздел, соберите заявку, менеджер свяжется с вами в WhatsApp.')}</p>
      </div>
      <div className="wrap doors">
        {SECTIONS.map(s => (
          <Link key={s.key} href={s.href} className="door">
            <div className="door-art"><SectionArt section={s.key} /></div>
            <h2>{t(s.label)}</h2>
            <p>{t(s.tagline)}</p>
          </Link>
        ))}
      </div>

      {SECTIONS.filter(s => bySection[s.key].length > 0).map(s => (
        <section key={s.key} className="wrap block">
          <div className="block-head"><p>{t('Каталог')}</p><h2>{t(s.label)}</h2></div>
          <OptProductGrid products={bySection[s.key]} sectionLabel={s.label} />
          <Link href={s.href} className="btn-line block-more">{t('Все модели')}</Link>
        </section>
      ))}

      <WholesaleTerms />

      <section className="wrap block opt-cta-band">
        <div className="block-head" style={{ marginBottom: 10 }}><h2>{t('Нужен прайс или образцы?')}</h2></div>
        <p>{t('Напишите менеджеру: пришлём актуальный прайс, наличие по размерам и условия доставки.')}</p>
        <a href={whatsappLink(t('Здравствуйте! Интересует опт: трусики / тапки. Пришлите, пожалуйста, прайс.'))} target="_blank" rel="noopener noreferrer" className="opt-wa-btn">
          {t('Написать в WhatsApp')}
        </a>
      </section>
    </>
  )
}
