'use client'
import Link from 'next/link'
import { useT } from '@/lib/i18n/client'
import { SECTIONS, whatsappLink } from '@/lib/wholesale'

export default function Footer() {
  const t = useT()
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <h3>{t('Опт')} <em>{t('без лишних шагов.')}</em></h3>
          <p style={{opacity:0.7,fontSize:13,maxWidth:340}}>
            {t('Соберите заявку на сайте, менеджер подтвердит наличие, цену и доставку в WhatsApp.')}
          </p>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="opt-wa-btn" style={{marginTop:16}}>
            {t('Написать в WhatsApp')}
          </a>
        </div>
        <div>
          <h6>{t('Каталог')}</h6>
          <ul>
            {SECTIONS.map(s => <li key={s.key}><Link href={s.href}>{t(s.label)}</Link></li>)}
          </ul>
        </div>
        <div>
          <h6>{t('Сервис')}</h6>
          <ul>
            {[['Доставка и оплата','/delivery'],['Возврат товара','/returns'],['Контакты','/contacts'],['Политика конфиденциальности','/privacy'],['Публичная оферта','/offer']].map(([l,h]) => (
              <li key={h}><Link href={h}>{t(l)}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h6>POD PLATIEM</h6>
          <ul>
            <li><a href="https://www.instagram.com/pod_platiem.official/" target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            <li><a>{t('Казахстан · Кыргызстан · Узбекистан')}</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 POD PLATIEM</span>
        <span style={{ fontSize: 11, opacity: 0.6, lineHeight: 1.6 }}>ТОО «Anabel Arto Lingerie» · БИН 150740013086 · г. Алматы, ул. Навои 7, корп. 2 · +7 776 699 9905 · podplatiem@gmail.com</span>
        <span>{t('ОПТОВЫЕ ПРОДАЖИ')}</span>
        <span>KZ · KG · UZ</span>
      </div>
    </footer>
  )
}
