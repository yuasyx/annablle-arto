// Крупные линейные иллюстрации разделов (без фото товаров).
export function PantiesArt({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 160" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 34h200l-12 28c-26 12-50 38-62 78h-52C82 100 58 74 32 62z" />
      <path d="M20 34c40 14 160 14 200 0" />
      <path d="M94 140c8-10 44-10 52 0" opacity=".6" />
      <path d="M40 44c30 8 130 8 160 0" strokeDasharray="2 6" opacity=".7" />
      <path d="M112 48c4 6 12 6 16 0" opacity=".8" />
    </svg>
  )
}

export function SlipperArt({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 160" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M24 116c0-20 16-32 40-36l48-8c20-4 32-20 52-20 28 0 52 24 52 52v12c0 6-4 8-10 8H36c-8 0-12-4-12-8z" />
      <path d="M88 76c8 12 24 20 44 20" />
      <path d="M30 128h186" strokeDasharray="2 6" opacity=".7" />
      <path d="M150 58c6 4 10 10 12 18" opacity=".6" />
      <circle cx="184" cy="84" r="3" opacity=".6" />
    </svg>
  )
}

export function TankArt({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 160" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M88 12c0 18-4 30-16 42 4 30 2 62-4 94h104c-6-32-8-64-4-94-12-12-16-24-16-42h-12c0 22-8 34-20 34s-20-12-20-34z" />
      <path d="M69 138h102" strokeDasharray="2 6" opacity=".7" />
      <path d="M120 58v66" opacity=".35" />
    </svg>
  )
}

export function SectionArt({ section, className }: { section: string; className?: string }) {
  if (section === 'odezhda') return <TankArt className={className} />
  return section === 'tapki' ? <SlipperArt className={className} /> : <PantiesArt className={className} />
}
