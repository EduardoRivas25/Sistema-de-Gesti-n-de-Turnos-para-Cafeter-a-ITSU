import { MENU } from './data'
import { useEffect, useState } from 'react'

export const dinero = (n) => `$${n.toFixed(2)}`

export function haceCuanto(ts, ahora = Date.now()) {
  const min = Math.floor((ahora - ts) / 60000)
  if (min < 1) return 'ahora'
  if (min < 60) return `hace ${min} min`
  return `hace ${Math.floor(min / 60)} h`
}

// Re-renderiza cada `ms` para actualizar relojes y "hace X min"
export function useReloj(ms = 30000) {
  const [ahora, setAhora] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return ahora
}

// Imagen de un producto (también para pedidos guardados antes de tener imágenes)
export const imagenDe = (item) => item.imagen || MENU.find((m) => m.id === item.id)?.imagen

export const esHoy = (ts) => new Date(ts).toDateString() === new Date().toDateString()

export const fechaHora = (ts) =>
  new Date(ts).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

// Modo oscuro: se guarda la elección; si no hay, se usa la del sistema
export function useTema() {
  const [oscuro, setOscuro] = useState(() => document.documentElement.classList.contains('dark'))
  const cambiar = () => {
    const nuevo = !oscuro
    document.documentElement.classList.toggle('dark', nuevo)
    localStorage.setItem('cafeteria-itsu-tema', nuevo ? 'oscuro' : 'claro')
    setOscuro(nuevo)
  }
  return [oscuro, cambiar]
}
