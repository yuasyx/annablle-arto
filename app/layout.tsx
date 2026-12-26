import type { Metadata, Viewport } from 'next'
import { Montserrat } from 'next/font/google'
import './globals.css'
import { LangProvider } from '@/lib/i18n/client'
import { getLang } from '@/lib/i18n/server'
import PhotoGuard from '@/components/store/PhotoGuard'

// Шрифт раздаётся с нашего сайта; cyrillic-ext нужен для казахских букв
const montserrat = Montserrat({ subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'], variable: '--font-main', display: 'swap' })

// Тёмная тема, если посетитель её выбрал. Скрипт стоит до содержимого, чтобы страница
// не мигала светлой. Админка всегда светлая.
const THEME_SCRIPT = `try{if(localStorage.getItem('theme')==='dark'&&location.pathname.indexOf('/admin')!==0)document.documentElement.dataset.theme='dark'}catch(e){}`

export const metadata: Metadata = {
  metadataBase: new URL('https://podplatiem.com'),
  verification: { google: 'iAobtB07L6xt5GasPfduNv2v7LqHG63L9VExtgGlH8I' },
  title: 'POD PLATIEM — трусики и домашняя одежда оптом в Казахстане',
  description: 'Оптовые продажи женских трусиков, маек и домашней одежды от 10 штук. Цены от 10 и от 20 штук, доставка по Казахстану, в Кыргызстан и Узбекистан.',
  // Фото товаров не должны попадать в поиск по картинкам (страницы индексируются как обычно)
  robots: { index: true, follow: true, noimageindex: true },
  openGraph: {
    title: 'POD PLATIEM — трусики и домашняя одежда оптом',
    description: 'Оптовые продажи женских трусиков, маек и домашней одежды от 10 штук. Доставка по Казахстану, в Кыргызстан и Узбекистан.',
    url: 'https://podplatiem.com',
    siteName: 'POD PLATIEM',
    locale: 'ru_RU',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = getLang()
  return (
    <html lang={lang} className={montserrat.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <PhotoGuard />
        <LangProvider initial={lang}>{children}</LangProvider>
      </body>
    </html>
  )
}
