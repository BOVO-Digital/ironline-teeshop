import { useEffect, useRef } from 'react'

// Pendule amorti : chaque t-shirt se balance autour de son crochet.
// N'importe quel composant peut donner une "pichenette" via kick(force).
const listeners = new Set()
export const kick = (force) => listeners.forEach((fn) => fn(force))

export function useSwing({ stiffness = 38, damping = 2.6, gain = 1 } = {}) {
  const ref = useRef(null)
  useEffect(() => {
    let angle = 0, vel = 0, last = performance.now(), raf
    const onKick = (f) => { vel += f * gain * (0.8 + Math.random() * 0.4) }
    listeners.add(onKick)
    const loop = (t) => {
      const dt = Math.min((t - last) / 1000, 0.032)
      last = t
      vel += (-stiffness * angle - damping * vel) * dt
      angle += vel * dt
      if (ref.current) ref.current.style.transform = `rotate(${angle.toFixed(3)}deg)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { listeners.delete(onKick); cancelAnimationFrame(raf) }
  }, [stiffness, damping, gain])
  return ref
}
