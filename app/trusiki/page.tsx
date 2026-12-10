export const revalidate = 0
import type { Metadata } from 'next'
import SectionPage from '@/components/store/SectionPage'

export const metadata: Metadata = {
  title: 'Трусики оптом — POD PLATIEM',
  description: 'Женские трусики оптом от 10 штук. Цены от 10 и от 20 штук, доставка по Казахстану, в Кыргызстан и Узбекистан.',
}

export default function Page({ searchParams }: { searchParams: { cat?: string } }) {
  return <SectionPage section="trusiki" cat={searchParams.cat} />
}
