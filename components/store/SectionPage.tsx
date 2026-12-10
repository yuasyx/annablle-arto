import Link from 'next/link'
import Header from './Header'
import Footer from './Footer'
import OptProductGrid from './OptProductGrid'
import WholesaleTerms from './WholesaleTerms'
import { loadProducts, loadStoreCategories } from '@/lib/storefront'
import { sectionByKey, SectionKey } from '@/lib/wholesale'
import { getT } from '@/lib/i18n/server'

// Страница раздела: /trusiki или /tapki. ?cat=<slug> — подкатегория раздела.
export default async function SectionPage({ section, cat }: { section: SectionKey; cat?: string }) {
  const t = getT()
  const info = sectionByKey(section)!
  const cats = (await loadStoreCategories()).filter(c => c.section === section)
  const active = cat ? cats.find(c => c.slug === cat) : undefined
  const products = await loadProducts({ section, categoryId: active?.id })

  return (
    <main>
      <Header section={section} />
      <div className="catalog-head">
        <div className="crumbs">
          <Link href="/">{t('Главная')}</Link> / {active ? <><Link href={info.href}>{t(info.label)}</Link> / {t(active.name)}</> : t(info.label)}
        </div>
        <div className="catalog-title">
          <h1>{t(active?.name || info.label)} <em>{t('оптом')}</em></h1>
        </div>
        <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 6 }}>
          {products.length > 0 ? t('Моделей: {n}', { n: products.length }) : t(info.tagline)}
        </p>
        {cats.length > 1 && (
          <div className="opt-chips">
            <Link href={info.href} className={`opt-chip ${!active ? 'on' : ''}`}>{t('Все')}</Link>
            {cats.map(c => (
              <Link key={c.id} href={`${info.href}?cat=${encodeURIComponent(c.slug)}`} className={`opt-chip ${active?.id === c.id ? 'on' : ''}`}>
                {t(c.name)}
              </Link>
            ))}
          </div>
        )}
      </div>
      <section style={{ paddingTop: 8 }}>
        <OptProductGrid products={products} sectionLabel={info.label} />
      </section>
      <section style={{ paddingTop: 0 }}>
        <WholesaleTerms />
      </section>
      <Footer />
    </main>
  )
}
