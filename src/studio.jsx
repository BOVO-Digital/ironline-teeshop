import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import teeSource from './Tee.jsx?raw'
import './studio.css'

// Mise en scène du reel 1080x1920 : accroche, téléphone, code, appel à l'action.

const KW = /\b(import|from|export|default|function|return|const|let|if|for|of|new|while|null|true|false)\b/g
function highlight(line) {
  const esc = line.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  if (/^\s*\/\//.test(line)) return `<span class="c">${esc}</span>`
  return esc
    .replace(/('[^']*'|`[^`]*`)/g, '<span class="s">$1</span>')
    .replace(KW, '<span class="k">$1</span>')
    .replace(/\b(\d+(\.\d+)?)\b/g, '<span class="n">$1</span>')
    .replace(/\b([a-zA-Z_]\w*)(?=\()/g, '<span class="f">$1</span>')
}

function Code() {
  const lines = teeSource.split('\n')
  const box = useRef(null)
  const [active, setActive] = useState(0)
  useEffect(() => {
    let raf, t0
    const tick = (t) => {
      t0 ??= t
      const k = ((t - t0) / 1000) * 1.6 // lignes / seconde
      setActive(Math.floor(k + 6) % lines.length)
      if (box.current) box.current.scrollTop = Math.max(0, k * 26.4 - 80)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [lines.length])
  return (
    <div className="code">
      <div className="tabs"><span className="tab on">Tee.jsx</span><span className="tab">swing.js</span><span className="tab">App.jsx</span></div>
      <div className="lines" ref={box}>
        {lines.map((l, i) => (
          <div key={i} className={i === active ? 'ln on' : 'ln'}>
            <em>{i + 1}</em>
            <code dangerouslySetInnerHTML={{ __html: highlight(l) || ' ' }} />
          </div>
        ))}
      </div>
    </div>
  )
}

function Cursor() {
  const ref = useRef(null)
  const [clicks, setClicks] = useState([])
  useEffect(() => {
    const mv = (e) => { ref.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)` }
    const dn = (e) => {
      const id = Math.random()
      setClicks((c) => [...c, { id, x: e.clientX, y: e.clientY }])
      setTimeout(() => setClicks((c) => c.filter((k) => k.id !== id)), 500)
    }
    addEventListener('pointermove', mv, true)
    addEventListener('pointerdown', dn, true)
    return () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerdown', dn, true) }
  }, [])
  return (
    <>
      {clicks.map((c) => <span key={c.id} className="ripple" style={{ left: c.x, top: c.y }} />)}
      <svg ref={ref} className="cursor" viewBox="0 0 24 24" width="44" height="44">
        <path d="M4 2l16 11-7 1.4 4.2 7.6-3 1.6-4.2-7.7L4 20z" fill="#111" stroke="#fff" strokeWidth="1.4" />
      </svg>
    </>
  )
}

// Barre d'état iOS : heure, réseau, Wi-Fi, batterie
function StatusBar() {
  return (
    <div className="statusbar">
      <span className="time">9:41</span>
      <span className="icons">
        <svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
        <svg viewBox="0 0 16 12" width="16" height="12"><path d="M8 2.6c2.3 0 4.4.9 5.9 2.4l1.1-1.1A9.9 9.9 0 0 0 8 1 9.9 9.9 0 0 0 1 3.9L2.1 5A8.3 8.3 0 0 1 8 2.6zm0 3.2c1.4 0 2.7.6 3.7 1.5l1.1-1.1A6.8 6.8 0 0 0 8 4.2a6.8 6.8 0 0 0-4.8 2l1.1 1.1c1-.9 2.3-1.5 3.7-1.5zm0 3.2c.6 0 1.1.2 1.5.6L8 11.1 6.5 9.6c.4-.4.9-.6 1.5-.6z"/></svg>
        <svg viewBox="0 0 27 13" width="27" height="13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" strokeOpacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2.5"/><path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2z" fillOpacity=".45"/></svg>
      </span>
    </div>
  )
}

function Studio() {
  return (
    <div className="studio">
      <div className="hook">Une boutique de t-shirts<br />vraiment <b>réaliste</b> 👕🔥</div>
      <div className="desk">
        <div className="phone">
          <span className="btn action" /><span className="btn vol-up" /><span className="btn vol-down" />
          <span className="btn power" /><span className="btn camera" />
          <div className="bezel">
            <div className="screen-wrap">
              <App />
              <StatusBar />
              <div className="island"><i /></div>
              <div className="home-indicator" />
            </div>
          </div>
        </div>
        <Code />
      </div>
      <div className="cta-reel">Dis-moi en commentaire<br />si tu veux <b>le code</b> 👇</div>
      <Cursor />
    </div>
  )
}

createRoot(document.getElementById('root')).render(<Studio />)
