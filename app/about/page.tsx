import { redirect } from 'next/navigation'

// Страница «О бренде» была про бельё. Пока нет нового текста — ведём на главную.
export default function AboutPage() {
  redirect('/')
}
