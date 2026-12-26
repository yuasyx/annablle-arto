'use client'
import Link from 'next/link'
import { useCart } from '@/lib/cart'
import { formatPrice } from '@/lib/utils'
import { priceLines, SECTIONS } from '@/lib/wholesale'
import { useT } from '@/lib/i18n/client'
import OrderLines from './OrderLines'

export default function CartDrawer({ onClose }: { onClose: () => void }) {
  const items = useCart(s => s.items)
  const t = useT()
  const { total, pieces, hasBelowMin, lines } = priceLines(items)
  const priceOnRequest = lines.some(l => l.unit === 0)

  return (
    <>
      <div onClick={onClose} style={{position:'fixed',inset:0,background:'rgba(58,40,40,0.5)',backdropFilter:'blur(6px)',zIndex:90,animation:'fadein .25s ease'}} />
      <div style={{position:'fixed',right:0,top:0,height:'100vh',width:500,maxWidth:'100vw',background:'var(--cream)',zIndex:91,display:'flex',flexDirection:'column',animation:'slidein .35s cubic-bezier(.2,.7,.2,1)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'22px 24px',borderBottom:'1px solid var(--line)'}}>
          <h3 style={{fontFamily:'Cormorant Garamond,serif',fontWeight:300,fontStyle:'italic',fontSize:28}}>
            {t('Заявка')} <span style={{fontFamily:'JetBrains Mono,monospace',fontSize:12,opacity:0.5,fontStyle:'normal'}}>({pieces} {t('шт')})</span>
          </h3>
          <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',fontSize:24,color:'var(--ink)'}} aria-label={t('Закрыть')}>×</button>
        </div>

        <div style={{flex:1,overflow:'auto',padding:'8px 24px'}}>
          {items.length === 0 ? (
            <div style={{textAlign:'center',padding:'80px 20px',color:'var(--ink-soft)'}}>
              <h4 style={{fontFamily:'Cormorant Garamond,serif',fontSize:24,fontStyle:'italic',fontWeight:300}}>{t('Заявка пока пустая')}</h4>
              <p style={{fontSize:13,margin:'8px 0 20px'}}>{t('Выберите раздел и добавьте модели')}</p>
              <div style={{display:'flex',gap:10,justifyContent:'center'}}>
                {SECTIONS.map(s => <Link key={s.key} href={s.href} onClick={onClose} className="opt-chip">{t(s.label)}</Link>)}
              </div>
            </div>
          ) : <OrderLines onNavigate={onClose} />}
        </div>

        {items.length > 0 && (
          <div style={{padding:'22px 24px',borderTop:'1px solid var(--line)',display:'flex',flexDirection:'column',gap:10}}>
            <div style={{display:'flex',justifyContent:'space-between',fontFamily:'Cormorant Garamond,serif',fontSize:22}}>
              <span>{t('Итого')}</span><span>{total > 0 || !priceOnRequest ? formatPrice(total) : t('по запросу')}{total > 0 && priceOnRequest ? ' +' : ''}</span>
            </div>
            <p style={{fontSize:12,color:'var(--ink-soft)'}}>{t('Доставка рассчитывается менеджером после заявки.')}</p>
            {hasBelowMin && <p className="opt-warn">{t('Доберите минимальное количество по отмеченным моделям, чтобы отправить заявку.')}</p>}
            <Link href="/checkout" onClick={e => { if (hasBelowMin) e.preventDefault(); else onClose() }} className={`opt-primary ${hasBelowMin ? 'disabled' : ''}`} aria-disabled={hasBelowMin}>
              {t('Оформить заявку')}
            </Link>
          </div>
        )}
      </div>
    </>
  )
}
