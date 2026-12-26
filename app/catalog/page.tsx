import { redirect } from 'next/navigation'

// Старый каталог белья закрыт. Старые ссылки (реклама, поиск Google) ведут на главную
// с выбором раздела «Трусики» / «Майки, домашняя одежда».
export default function CatalogPage() {
  redirect('/')
}
