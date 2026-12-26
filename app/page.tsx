export const revalidate = 0
import Header from '@/components/store/Header'
import Footer from '@/components/store/Footer'
import WholesaleHome from '@/components/store/WholesaleHome'
import { loadProducts } from '@/lib/storefront'
import { SECTIONS } from '@/lib/wholesale'

export default async function HomePage() {
  const lists = await Promise.all(SECTIONS.map(s => loadProducts({ section: s.key, limit: 6 })))
  const products = Object.fromEntries(SECTIONS.map((s, i) => [s.key, lists[i]]))
  return (
    <main>
      <Header />
      <WholesaleHome products={products} />
      <Footer />
    </main>
  )
}
