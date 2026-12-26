'use client'
import { useT } from '@/lib/i18n/client'

// Светлая / тёмная тема. Выбор хранится в браузере посетителя; при загрузке его
// применяет короткий скрипт в app/layout.tsx (THEME_SCRIPT), чтобы страница не мигала.
export default function ThemeToggle() {
  const t = useT()
  function toggle() {
    const root = document.documentElement
    const dark = root.dataset.theme !== 'dark'
    if (dark) root.dataset.theme = 'dark'
    else delete root.dataset.theme
    try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch {}
  }
  return (
    <button type="button" onClick={toggle} className="theme-btn" aria-label={t('Светлая или тёмная тема')} title={t('Светлая или тёмная тема')}>
      <svg className="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.500 10.500z" /></svg>
      <svg className="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" /></svg>
    </button>
  )
}
