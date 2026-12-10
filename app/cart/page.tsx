import { redirect } from 'next/navigation'

// Заявка оформляется на одной странице: позиции и контакты вместе.
export default function CartPage() {
  redirect('/checkout')
}
