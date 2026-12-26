export const revalidate = 0
import type { Metadata } from 'next'
import SectionPage from '@/components/store/SectionPage'

export const metadata: Metadata = {
  title: 'Майки и домашняя одежда оптом — POD PLATIEM',
  description: 'Майки, футболки, боди, водолазки, леггинсы и домашняя одежда оптом от 10 штук. Доставка по Казахстану, в Кыргызстан и Узбекистан.',
}

export default function Page({ searchParams }: { searchParams: { cat?: string } }) {
  return <SectionPage section="odezhda" cat={searchParams.cat} />
}
