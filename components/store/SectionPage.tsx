import Link from 'next/link'
import Header from './Header'
import Footer from './Footer'
import CatalogView from './CatalogView'
import WholesaleTerms from './WholesaleTerms'
import { loadProducts, loadStoreCategories } from '@/lib/storefront'
import { sectionByKey, SectionKey } from '@/lib/wholesale'
import { getT } from '@/lib/i18n/server'

const INTRO: Record<SectionKey, string> = {
  trusiki: 'Оптовая коллекция для магазинов и селлеров. Выберите модель и цвет, укажите количество, и менеджер посчитает заказ.',
  odezhda: 'Майки, футболки, боди, водолазки, леггинсы и домашние комплекты. Выберите модель, цвет и количество, менеджер подтвердит наличие, цену и срок.',
  tapki: 'Домашние тапочки для магазинов и селлеров. Выберите модель и цвет, укажите количество, и менеджер посчитает заказ.',
}

// Страница раздела: /trusiki или /odezhda. ?cat=<slug> — подкатегория раздела.
export default async function SectionPage({ section, cat }: { section: SectionKey; cat?: string }) {
  const t = getT()
  const info = sectionByKey(section)!
  const cats = (await loadStoreCategories()).filter(c => c.section === section)
  const active = cat ? cats.find(c => c.slug === cat) : undefined
  const products = await loadProducts({ section, categoryId: active?.id })

  return (
    <main>
      <Header section={section} />
      <div className="page-head">
        <h1>{t(active?.name || info.label)} {t('оптом')}</h1>
        <p>{t(INTRO[section])}</p>
      </div>
      <div className="wrap">
        {cats.length > 1 && (
          <div className="opt-chips" style={{ justifyContent: 'center', marginBottom: 28 }}>
            <Link href={info.href} className={`opt-chip ${!active ? 'on' : ''}`}>{t('Все')}</Link>
            {cats.map(c => (
              <Link key={c.id} href={`${info.href}?cat=${encodeURIComponent(c.slug)}`} className={`opt-chip ${active?.id === c.id ? 'on' : ''}`}>
                {t(c.name)}
              </Link>
            ))}
          </div>
        )}
        <CatalogView products={products} sectionLabel={info.label} />
      </div>
      <WholesaleTerms />
      <Footer />
    </main>
  )
}
