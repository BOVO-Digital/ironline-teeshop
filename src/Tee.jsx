import { useEffect, useId, useRef, useState } from 'react'

// T-shirt dessiné 100% en code : forme, plis, ombre, cintre, marquage.
// Le changement de couleur se fait par une "vague" qui monte dans le tissu.

const BODY =
  'M112 30 Q150 62 188 30 L238 44 L292 98 L262 142 L238 126 L240 318 Q150 328 60 318 L62 126 L38 142 L8 98 L62 44 Z'

export const HOOK = 'M150 20 L150 -12 C150 -22 136 -26 136 -40 C136 -56 164 -56 164 -40 C164 -33 159 -30 155 -31'
// encolure : l'intérieur du dos se voit par l'ouverture du col
const NECK_FRONT = 'M112 30 Q150 62 188 30 Q150 40 112 30 Z'
// zones au-dessus de l'encolure (avant / dos) : seul endroit où le cintre, placé
// à l'intérieur du t-shirt, peut se voir
const ABOVE_FRONT = 'M108 -80 L192 -80 L192 30 L188 30 Q150 62 112 30 L108 30 Z'
const ABOVE_BACK = 'M108 -80 L192 -80 L192 30 L188 30 Q150 40 112 30 L108 30 Z'
// cintre en bois : bosse centrale à y=26, bras qui partent sous les épaules
const HANGER = 'M76 60 Q150 -6 224 60 L224 68 Q150 6 76 68 Z'
const HEM = 'M64 308 Q150 318 238 308'
const SLEEVE_L = 'M15 92 L44 136'
const SLEEVE_R = 'M285 92 L256 136'

const FOLDS = [
  'M96 140 Q104 220 92 300',
  'M206 150 Q196 230 210 306',
  'M150 70 Q146 180 156 310',
  'M66 132 Q80 136 92 128',
  'M234 132 Q222 136 210 128',
]

export function isLight(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 160
}

function wavePath(p, phase) {
  const top = 340 - p * 420
  const amp = 16 * Math.sin(Math.PI * Math.min(p, 1))
  let d = ''
  for (let x = 0; x <= 300; x += 10) {
    const y = top + amp * Math.sin((x / 300) * Math.PI * 3 + phase)
    d += (x === 0 ? 'M' : 'L') + x + ' ' + y.toFixed(1) + ' '
  }
  return d + 'L300 360 L0 360 Z'
}

// Anime la couleur : garde l'ancienne en fond, la nouvelle monte en vague
function useWave(color, duration = 950) {
  const [state, setState] = useState({ from: color, to: color, p: 1, phase: 0 })
  const prev = useRef(color)
  useEffect(() => {
    if (prev.current === color) return
    const from = prev.current
    prev.current = color
    let raf, t0
    const tick = (t) => {
      t0 ??= t
      const k = Math.min((t - t0) / duration, 1)
      const p = 1 - Math.pow(1 - k, 3)
      setState({ from, to: color, p, phase: t / 140 })
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [color, duration])
  return state
}

function Print({ side, ink }) {
  if (side === 'back')
    return (
      <g fill={ink} textAnchor="middle" fontFamily="'Oswald','Arial Narrow',sans-serif" fontWeight="700">
        <text x="150" y="104" fontSize="30" letterSpacing="3">IRONLINE</text>
        <text x="150" y="210" fontSize="104" letterSpacing="-2">07</text>
        <text x="150" y="240" fontSize="11" letterSpacing="3" fontWeight="500">LIFT · REST · REPEAT</text>
      </g>
    )
  return (
    <g fill={ink} textAnchor="middle" fontFamily="'Oswald','Arial Narrow',sans-serif">
      <text x="150" y="112" fontSize="26" fontWeight="700" letterSpacing="4">IRONLINE</text>
      <rect x="128" y="120" width="44" height="1.6" />
      <text x="150" y="134" fontSize="8.5" letterSpacing="2.5">EST. 2026</text>
    </g>
  )
}

export default function Tee({ color, side = 'front', tag = false, className, style }) {
  const uid = useId().replace(/:/g, '')
  const { from, to, p, phase } = useWave(color)
  const base = p > 0.5 ? to : from
  const ink = isLight(base) ? '#1b1b1b' : '#f4f1ea'

  return (
    <svg viewBox="0 -74 300 450" className={className} style={style} aria-hidden>
      <defs>
        <clipPath id={`body-${uid}`}>
          <path d={BODY} />
        </clipPath>
        <linearGradient id={`light-${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".22" />
        </linearGradient>
        <linearGradient id={`fall-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".12" />
          <stop offset=".2" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".14" />
        </linearGradient>
        <filter id={`shadow-${uid}`} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="6" dy="16" stdDeviation="12" floodColor="#3a2f20" floodOpacity=".28" />
        </filter>
        <filter id={`cotton-${uid}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0" />
        </filter>
        <clipPath id={`above-${uid}`}>
          <path d={side === 'front' ? ABOVE_FRONT : ABOVE_BACK} />
        </clipPath>
        <linearGradient id={`wood-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2b57a" />
          <stop offset=".45" stopColor="#b07d45" />
          <stop offset="1" stopColor="#7a4f27" />
        </linearGradient>
        <linearGradient id={`chrome-${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#6b6d71" />
          <stop offset=".45" stopColor="#eceef1" />
          <stop offset="1" stopColor="#5d5f63" />
        </linearGradient>
        <filter id={`soft-${uid}`}>
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {/* crochet chromé du cintre : son sommet (150,-52) repose sur la tringle */}
      <path d={HOOK} fill="none" stroke="#5f6063" strokeWidth="5" strokeLinecap="round" />
      <path d={HOOK} fill="none" stroke="#d9dade" strokeWidth="1.6" strokeLinecap="round" transform="translate(-.8 -.8)" />

      <g filter={`url(#shadow-${uid})`}>
        <g clipPath={`url(#body-${uid})`}>
          <rect x="0" y="0" width="300" height="340" fill={from} />
          {p < 1 && <path d={wavePath(p, phase)} fill={to} />}
          {p >= 1 && <rect x="0" y="0" width="300" height="340" fill={to} />}
          <g style={{ transition: 'fill .4s' }}>
            <Print side={side} ink={ink} />
          </g>
          <rect x="0" y="0" width="300" height="340" fill={`url(#light-${uid})`} />
          <rect x="0" y="0" width="300" height="340" fill={`url(#fall-${uid})`} />
          <g filter={`url(#soft-${uid})`} stroke="#000" strokeOpacity=".16" strokeWidth="7" fill="none">
            {FOLDS.map((d) => <path key={d} d={d} />)}
          </g>
          <rect x="0" y="0" width="300" height="340" filter={`url(#cotton-${uid})`} />
          {/* coutures : ourlet du bas et des manches, épaules */}
          <g fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1" strokeDasharray="3 2.4">
            <path d={HEM} /><path d={SLEEVE_L} /><path d={SLEEVE_R} />
            <path d="M62 46 L66 124" strokeOpacity=".14" /><path d="M238 46 L234 124" strokeOpacity=".14" />
          </g>
          <g fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="1" strokeDasharray="3 2.4" transform="translate(0 1)">
            <path d={HEM} /><path d={SLEEVE_L} /><path d={SLEEVE_R} />
          </g>
        </g>
      </g>

      {/* intérieur visible par l'encolure : dos du t-shirt (vue avant) ou panneau du dos (vue arrière) */}
      <path d={NECK_FRONT} fill={base} />
      {side === 'front' && <path d={NECK_FRONT} fill="#000" fillOpacity=".38" />}

      {/* cintre en bois : à l'intérieur du t-shirt, on ne le voit qu'au-dessus de l'encolure */}
      <g clipPath={`url(#above-${uid})`}>
        <path d={HANGER} fill={`url(#wood-${uid})`} />
        <path d="M80 58 Q150 -4 220 58" fill="none" stroke="#f5d6a6" strokeOpacity=".8" strokeWidth="1.1" />
        <path d={HANGER} fill="none" stroke="#5a3a1c" strokeOpacity=".35" strokeWidth=".8" />
      </g>
      {/* virole chromée qui fixe le crochet dans le bois */}
      <rect x="146.2" y="16" width="7.6" height="12" rx="1.6" fill={`url(#chrome-${uid})`} stroke="#4c4e52" strokeWidth=".6" />

      {/* bord-côte du col */}
      {side === 'front' ? (
        <g>
          <path d="M112 30 Q150 62 188 30" fill="none" stroke={base} strokeWidth="6" />
          <path d="M112 30 Q150 62 188 30" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="6" />
          <path d="M114 33 Q150 64 186 33" fill="none" stroke="#000" strokeOpacity=".3" strokeWidth="1" strokeDasharray="3 2.4" />
        </g>
      ) : (
        <g>
          <path d="M112 30 Q150 40 188 30" fill="none" stroke={base} strokeWidth="6" />
          <path d="M112 30 Q150 40 188 30" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="6" />
          <path d="M114 33 Q150 42 186 33" fill="none" stroke="#000" strokeOpacity=".3" strokeWidth="1" strokeDasharray="3 2.4" />
        </g>
      )}

      {tag && (
        <g transform="translate(118 50) rotate(-6)">
          <path d="M8 4 C8 -4 14 -10 18 -14" fill="none" stroke="#8a8378" strokeWidth=".8" />
          <circle cx="8" cy="5" r="1.6" fill="none" stroke="#bdb4a3" strokeWidth=".8" />
          <rect width="16" height="44" rx="2" fill="#f6f2e8" stroke="#d8d0bf" />
          <text x="8" y="22" fontSize="6" textAnchor="middle" fill="#333" fontFamily="Oswald, sans-serif">$34</text>
        </g>
      )}
    </svg>
  )
}
