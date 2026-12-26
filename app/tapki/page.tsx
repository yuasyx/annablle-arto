export const revalidate = 0
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import SectionPage from '@/components/store/SectionPage'
import { sectionByKey } from '@/lib/wholesale'

export const metadata: Metadata = {
  title: 'Тапки оптом — POD PLATIEM',
  description: 'Домашние тапочки оптом от 10 штук. Цены от 10 и от 20 штук, доставка по Казахстану, в Кыргызстан и Узбекистан.',
}

export default function Page({ searchParams }: { searchParams: { cat?: string } }) {
  // Раздел скрыт в lib/wholesale.ts: старые ссылки ведут на главную
  if (!sectionByKey('tapki')) redirect('/')
  return <SectionPage section="tapki" cat={searchParams.cat} />
}
