import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Tee from './Tee.jsx'
import { useSwing, kick } from './swing.js'
import { COLORS, PRODUCTS, SIZES } from './data.js'
import './App.css'

const FLY = { duration: 680, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }

// Transition "FLIP" maison : le t-shirt vole du portant vers la fiche à
// l'intérieur de l'écran (clippé par .app), contrairement aux View Transitions
// qui se dessinent au-dessus de toute la page.
function flip(el, fromRect, appEl, reverse) {
  const to = el.getBoundingClientRect()
  const k = appEl.getBoundingClientRect().width / appEl.offsetWidth // échelle du conteneur
  const s = fromRect.width / to.width
  const t = `translate(${(fromRect.left - to.left) / k}px, ${(fromRect.top - to.top) / k}px) scale(${s})`
  const frames = [{ transform: t }, { transform: 'none' }]
  return el.animate(reverse ? frames.reverse() : frames, FLY)
}

function Bag({ count }) {
  const [bump, setBump] = useState(false)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    setBump(true)
    const t = setTimeout(() => setBump(false), 450)
    return () => clearTimeout(t)
  }, [count])
  return (
    <button className={`bag ${bump ? 'bump' : ''}`} aria-label="Panier">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M5 8h14l-1.2 12H6.2z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      {count > 0 && <span className="badge">{count}</span>}
    </button>
  )
}

// La tringle métallique : les crochets reposent dessus
function Rod({ className }) {
  return <div className={`rod ${className ?? ''}`}><i /><i /></div>
}

function Hanging({ product, color, hidden, onOpen }) {
  const swing = useSwing({ gain: 1 })
  return (
    <button className="hanging" onClick={(e) => onOpen(e.currentTarget.querySelector('svg'))}>
      <div ref={swing} className="pivot" style={{ visibility: hidden ? 'hidden' : 'visible' }}>
        <Tee color={color} tag className="tee-sm" />
      </div>
      <div className="cap">
        <span>{product.name}</span>
        <small>${product.price}.00</small>
      </div>
    </button>
  )
}

function Rail({ colors, cart, openId, onOpen }) {
  const scroller = useRef(null)
  const lastX = useRef(0)
  const onScroll = () => {
    const x = scroller.current.scrollLeft
    kick(Math.max(-30, Math.min(30, (x - lastX.current) * -0.9)))
    lastX.current = x
  }
  useEffect(() => kick(18), [])
  return (
    <section className="screen rail" aria-hidden={!!openId}>
      <header className="top">
        <h1 className="logo">Ironline</h1>
        <Bag count={cart} />
      </header>
      <p className="eyebrow">New drop · Training capsule</p>
      <div className="track">
        <Rod className="rod-rail" />
        <div className="scroller" ref={scroller} onScroll={onScroll}>
          {PRODUCTS.map((p) => (
            <Hanging key={p.id} product={p} color={colors[p.id]} hidden={openId === p.id}
              onOpen={(svg) => onOpen(p.id, svg)} />
          ))}
        </div>
      </div>
      <p className="hint"><i />Tap a piece to look closer.</p>
    </section>
  )
}

function Detail({ product, color, setColor, cart, onAdd, fromRect, appRef, onClosed }) {
  const swing = useSwing({ gain: 0.6, stiffness: 30 })
  const fly = useRef(null)
  const [angle, setAngle] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [size, setSize] = useState('M')
  const [adding, setAdding] = useState('idle')
  const [leaving, setLeaving] = useState(false)
  const drag = useRef(null)
  const back = Math.abs(((angle % 360) + 360) % 360 - 180) < 90
  const index = PRODUCTS.indexOf(product) + 1
  const colorName = COLORS.find((c) => c.hex === color)?.name ?? product.name.replace(' Tee', '')

  useLayoutEffect(() => {
    flip(fly.current, fromRect(), appRef.current, false).finished.then(() => kick(10))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => {
    if (leaving) return
    setLeaving(true)
    setAngle(Math.round(angle / 360) * 360)
    flip(fly.current, fromRect(), appRef.current, true).finished.then(onClosed)
  }

  const down = (e) => {
    drag.current = { x: e.clientX, start: angle, moved: false }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    if (Math.abs(dx) > 4) drag.current.moved = true
    setAngle(drag.current.start + dx * 0.9)
  }
  const up = () => {
    const d = drag.current
    drag.current = null
    setDragging(false)
    if (!d) return
    setAngle(d.moved ? Math.round(angle / 180) * 180 : d.start + 180)
    kick(8)
  }

  const add = () => {
    if (adding !== 'idle') return
    setAdding('adding')
    setTimeout(() => { setAdding('done'); onAdd() }, 900)
    setTimeout(() => setAdding('idle'), 2000)
  }

  return (
    <section className={`screen detail ${leaving ? 'leaving' : ''}`}>
      <div className="backdrop" />
      <header className="top fade">
        <button className="round" onClick={close} aria-label="Retour">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        <Bag count={cart} />
      </header>

      <div className="stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <Rod className="rod-detail fade" />
        <div ref={fly} className="fly">
          <div ref={swing} className="pivot">
            <div className="flipper" style={{ transform: `rotateY(${angle}deg)`, transition: dragging ? 'none' : 'transform .7s cubic-bezier(.2,.8,.2,1)' }}>
              <Tee color={color} side="front" className="tee-lg face" />
              <Tee color={color} side="back" className="tee-lg face backface" />
            </div>
          </div>
        </div>
      </div>

      <div className="swatches fade">
        {COLORS.slice(0, 4).map((c) => (
          <button key={c.hex} className={`dot ${c.hex === color ? 'on' : ''}`} style={{ '--c': c.hex }}
            onClick={() => { setColor(c.hex); kick(6) }} aria-label={c.name} />
        ))}
        <span className="swatch-name">{colorName}</span>
      </div>

      <div className="info fade">
        <small className="count">{String(index).padStart(2, '0')} / {String(PRODUCTS.length).padStart(2, '0')}</small>
        <h2>{product.name}</h2>
        <p className="price">${product.price}.00</p>
        <div className="pager"><i className={!back ? 'on' : ''} /><i className={back ? 'on' : ''} /></div>
        <p className="turn">{back ? 'Back' : 'Front'} · swipe to turn</p>
      </div>

      <div className="buy fade">
        <div className="row"><small>SIZE</small><small className="muted">Chest 55 cm · Length 71 cm</small></div>
        <div className="sizes" style={{ '--i': SIZES.indexOf(size) }}>
          <span className="pill" />
          {SIZES.map((s) => (
            <button key={s} className={s === size ? 'on' : ''} onClick={() => setSize(s)}>{s}</button>
          ))}
        </div>
        <button className={`cta ${adding}`} onClick={add}>
          {adding === 'idle' && <>Add to bag</>}
          {adding === 'adding' && <><span className="spin" />Adding…</>}
          {adding === 'done' && <>Added ✓</>}
        </button>
      </div>
    </section>
  )
}

export default function App() {
  const appRef = useRef(null)
  const [open, setOpen] = useState(null)
  const [cart, setCart] = useState(1)
  const [colors, setColors] = useState(() => Object.fromEntries(PRODUCTS.map((p) => [p.id, p.color])))
  const product = PRODUCTS.find((p) => p.id === open)
  // rect du t-shirt correspondant sur le portant (le portant reste monté dessous)
  const railRect = () => appRef.current.querySelector(`.hanging:nth-child(${PRODUCTS.indexOf(product) + 1}) svg`).getBoundingClientRect()

  return (
    <div className="app" ref={appRef}>
      <Rail colors={colors} cart={cart} openId={open} onOpen={(id) => setOpen(id)} />
      {product && (
        <Detail
          key={product.id}
          product={product}
          color={colors[product.id]}
          setColor={(c) => setColors((s) => ({ ...s, [product.id]: c }))}
          cart={cart}
          onAdd={() => setCart((n) => n + 1)}
          fromRect={railRect}
          appRef={appRef}
          onClosed={() => setOpen(null)}
        />
      )}
    </div>
  )
}
