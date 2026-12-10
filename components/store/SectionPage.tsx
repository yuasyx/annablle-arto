import Link from 'next/link'
import Header from './Header'
import Footer from './Footer'
import OptProductGrid from './OptProductGrid'
import WholesaleTerms from './WholesaleTerms'
import SectionHero from './SectionHero'
import Reveal from './Reveal'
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
    <main className={`opt-theme-${section}`}>
      <Header section={section} />
      <SectionHero section={section} title={active?.name || info.label} crumb={active?.name} count={products.length} />
      <div className="catalog-head" style={{ paddingTop: 0 }}>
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
        <Reveal><OptProductGrid products={products} sectionLabel={info.label} /></Reveal>
      </section>
      <section style={{ paddingTop: 0 }}>
        <Reveal><WholesaleTerms /></Reveal>
      </section>
      <Footer />
    </main>
  )
}
