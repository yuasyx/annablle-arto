'use client'
import Link from 'next/link'
import { useT } from '@/lib/i18n/client'
import { SECTIONS, whatsappLink } from '@/lib/wholesale'

export default function Footer() {
  const t = useT()
  return (
    <footer>
      <div className="wrap">
      <div className="footer-grid">
        <div>
          <h3>Pod Platiem</h3>
          <p>
            {t('Соберите заявку на сайте, менеджер подтвердит наличие, цену и доставку в WhatsApp.')}
          </p>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="opt-wa-btn">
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
          <h6>{t('Мы на связи')}</h6>
          <ul>
            <li><a href="https://www.instagram.com/pod_platiem.official/" target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            <li>{t('Казахстан · Кыргызстан · Узбекистан')}</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 POD PLATIEM</span>
        <span>ТОО «Anabel Arto Lingerie» · БИН 150740013086 · г. Алматы, ул. Навои 7, корп. 2 · +7 776 699 9905 · podplatiem@gmail.com</span>
      </div>
      </div>
    </footer>
  )
}
