export const revalidate = 0
import Header from '@/components/store/Header'
import Footer from '@/components/store/Footer'
import WholesaleHome from '@/components/store/WholesaleHome'
import { loadProducts } from '@/lib/storefront'

export default async function HomePage() {
  const [trusiki, tapki] = await Promise.all([
    loadProducts({ section: 'trusiki', limit: 4 }),
    loadProducts({ section: 'tapki', limit: 4 }),
  ])
  return (
    <main>
      <Header />
      <WholesaleHome trusiki={trusiki} tapki={tapki} />
      <Footer />
    </main>
  )
}
