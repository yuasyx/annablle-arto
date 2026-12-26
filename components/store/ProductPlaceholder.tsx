// Заглушка вместо фото, пока нет разрешённых фотографий товара.
// Как только в админке у товара появится фото, заглушка сама пропадёт.
export default function ProductPlaceholder({ section, label }: { section?: string | null; label?: string }) {
  const isTapki = section === 'tapki'
  return (
    <div className="opt-ph" aria-label={label || 'Фото скоро'}>
      <svg viewBox="0 0 120 80" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {isTapki ? (
          // тапочек сбоку
          <path d="M12 58c0-10 8-16 20-18l24-4c10-2 16-10 26-10 14 0 26 12 26 26v6c0 3-2 4-5 4H18c-4 0-6-2-6-4z M44 38c4 6 12 10 22 10" />
        ) : section === 'odezhda' ? (
          // майка спереди
          <path d="M46 8c0 10-2 14-8 20 2 16 1 30-2 44h48c-3-14-4-28-2-44-6-6-8-10-8-20h-6c0 11-3 16-8 16s-8-5-8-16z" />
        ) : (
          // трусики спереди
          <path d="M14 18h92l-6 14c-12 6-24 18-30 36H50C44 50 32 38 20 32z M14 18c18 6 74 6 92 0" />
        )}
      </svg>
      <span>{label || 'Фото скоро'}</span>
    </div>
  )
}
