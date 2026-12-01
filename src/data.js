export const COLORS = [
  { name: 'Chalk', hex: '#e8e5de' },
  { name: 'Cobalt', hex: '#2443d8' },
  { name: 'Tangerine', hex: '#f0661d' },
  { name: 'Berry', hex: '#c0185a' },
  { name: 'Forest', hex: '#1f5b3a' },
  { name: 'Onyx', hex: '#262626' },
]

export const PRODUCTS = [
  { id: 'onyx', name: 'Onyx Tee', color: '#262626' },
  { id: 'heather', name: 'Heather Tee', color: '#9d9d9b' },
  { id: 'navy', name: 'Navy Tee', color: '#1d2a4d' },
  { id: 'chalk', name: 'Chalk Tee', color: '#e8e5de' },
  { id: 'forest', name: 'Forest Tee', color: '#1f5b3a' },
  { id: 'sand', name: 'Sand Tee', color: '#c9b79a' },
].map((p) => ({ ...p, price: 34 }))

export const SIZES = ['S', 'M', 'L', 'XL']
