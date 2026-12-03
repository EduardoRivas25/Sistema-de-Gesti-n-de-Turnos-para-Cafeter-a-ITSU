// "Base de datos" simulada con localStorage.
// Se comparte entre pestañas, así la vista del alumno y la del personal se sincronizan.
import { useEffect, useState } from 'react'
import { ESTADOS, MENU } from './data'

const KEY = 'cafeteria-itsu-pedidos'
const EVENTO = 'cafeteria-itsu-cambio'

function leer() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

function guardar(pedidos) {
  localStorage.setItem(KEY, JSON.stringify(pedidos))
  window.dispatchEvent(new Event(EVENTO))
}

// Turno consecutivo por día: A-001, A-002, ...
function siguienteTurno(pedidos) {
  const hoy = new Date().toDateString()
  const deHoy = pedidos.filter((p) => new Date(p.creado).toDateString() === hoy)
  return 'A-' + String(deHoy.length + 1).padStart(3, '0')
}

export function crearPedido({ alumno, matricula, items, metodoPago, nota = '' }) {
  const pedidos = leer()
  const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0)
  const pedido = {
    id: crypto.randomUUID(),
    turno: siguienteTurno(pedidos),
    alumno,
    matricula,
    items,
    total,
    metodoPago, // 'en_linea' | 'en_caja'
    nota,
    estado: metodoPago === 'en_linea' ? ESTADOS.EN_COLA : ESTADOS.PENDIENTE_PAGO,
    creado: Date.now(),
    pagado: metodoPago === 'en_linea',
    // Bitácora de cambios de estado (para el historial)
    historial: [{ estado: metodoPago === 'en_linea' ? ESTADOS.EN_COLA : ESTADOS.PENDIENTE_PAGO, fecha: Date.now() }],
  }
  guardar([...pedidos, pedido])
  return pedido
}

// Cambia el estado y lo registra en la bitácora. `extra` guarda datos adicionales (pago, motivo, etc.)
export function cambiarEstado(id, estado, extra = {}) {
  guardar(
    leer().map((p) =>
      p.id === id
        ? { ...p, ...extra, estado, historial: [...(p.historial ?? []), { estado, fecha: Date.now() }] }
        : p,
    ),
  )
}

// Cobro en caja: registra lo que entregó el cliente y el cambio, y manda el pedido a la cola
export function cobrarEnCaja(id, recibido) {
  const p = leer().find((x) => x.id === id)
  if (!p || recibido < p.total) return false
  cambiarEstado(id, ESTADOS.EN_COLA, { pagado: true, recibido, cambio: recibido - p.total, pagadoEn: Date.now() })
  return true
}

export function cancelarPedido(id, motivo) {
  cambiarEstado(id, ESTADOS.CANCELADO, { motivoCancelacion: motivo })
}

// Exporta los pedidos a CSV (se abre en Excel)
export function exportarCSV(pedidos) {
  const enc = ['Turno', 'Fecha', 'Hora', 'Alumno', 'Matrícula', 'Productos', 'Total', 'Método', 'Recibido', 'Cambio', 'Estado', 'Indicaciones']
  const filas = pedidos.map((p) => {
    const d = new Date(p.creado)
    return [
      p.turno, d.toLocaleDateString('es-MX'), d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
      p.alumno, p.matricula, p.items.map((i) => `${i.cantidad} ${i.nombre}`).join(' + '), p.total,
      p.metodoPago === 'en_linea' ? 'En línea' : 'En caja', p.recibido ?? '', p.cambio ?? '', p.estado, p.nota ?? '',
    ]
  })
  const csv = [enc, ...filas].map((f) => f.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `pedidos-cafeteria-itsu-${new Date().toISOString().slice(0, 10)}.csv` })
  a.click()
  URL.revokeObjectURL(url)
}

export function borrarTodo() {
  guardar([])
}

// Tiempo estimado (min): suma de la preparación de los pedidos que van antes + el propio
export function minutosEstimados(pedido, pedidos) {
  const activos = pedidos.filter(
    (p) => [ESTADOS.EN_COLA, ESTADOS.PREPARANDO].includes(p.estado) && p.creado <= pedido.creado,
  )
  return activos.reduce(
    (s, p) =>
      s +
      p.items.reduce((m, i) => m + (MENU.find((x) => x.id === i.id)?.minutos ?? 3) * i.cantidad, 0),
    0,
  )
}

export function usePedidos() {
  const [pedidos, setPedidos] = useState(leer)
  useEffect(() => {
    const actualizar = () => setPedidos(leer())
    window.addEventListener(EVENTO, actualizar)
    window.addEventListener('storage', actualizar) // otras pestañas
    return () => {
      window.removeEventListener(EVENTO, actualizar)
      window.removeEventListener('storage', actualizar)
    }
  }, [])
  return pedidos
}

// Genera pedidos de ejemplo de los últimos días (para probar el historial)
export function cargarEjemplo() {
  const nombres = ['Ana López', 'Luis Pérez', 'Rosa Díaz', 'Iván Torres', 'Sofía Ruiz', 'Leo García', 'Mía Herrera', 'Diego Soto']
  const finales = [ESTADOS.ENTREGADO, ESTADOS.ENTREGADO, ESTADOS.ENTREGADO, ESTADOS.ENTREGADO, ESTADOS.CANCELADO]
  const ejemplo = []
  for (let dia = 6; dia >= 1; dia--) {
    const n = 3 + ((dia * 7) % 4)
    for (let k = 0; k < n; k++) {
      const creado = Date.now() - dia * 86400000 - (8 - k) * 1800000
      const prods = [MENU[(dia + k) % MENU.length], ...(k % 3 === 0 ? [MENU[(dia + 2 * k + 1) % MENU.length]] : [])]
      const items = prods.map((m) => ({ id: m.id, nombre: m.nombre, precio: m.precio, emoji: m.emoji, imagen: m.imagen, cantidad: 1 + ((k + dia) % 2) }))
      const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0)
      const metodoPago = k % 3 === 1 ? 'en_caja' : 'en_linea'
      const estado = finales[(dia + k) % finales.length]
      const recibido = metodoPago === 'en_caja' && estado !== ESTADOS.CANCELADO ? Math.ceil(total / 50) * 50 : undefined
      ejemplo.push({
        id: crypto.randomUUID(), turno: 'A-' + String(k + 1).padStart(3, '0'), alumno: nombres[(dia + k) % nombres.length],
        matricula: String(21040100 + ((dia * 13 + k * 7) % 90)), items, total, metodoPago, nota: k % 4 === 2 ? 'Sin azúcar' : '',
        estado, creado, pagado: estado !== ESTADOS.CANCELADO || metodoPago === 'en_linea',
        recibido, cambio: recibido != null ? recibido - total : undefined,
        motivoCancelacion: estado === ESTADOS.CANCELADO ? 'El cliente no llegó a pagar' : undefined,
        historial: [
          { estado: ESTADOS.EN_COLA, fecha: creado },
          ...(estado === ESTADOS.CANCELADO ? [{ estado, fecha: creado + 600000 }] : [
            { estado: ESTADOS.PREPARANDO, fecha: creado + 120000 },
            { estado: ESTADOS.LISTO, fecha: creado + 360000 },
            { estado: ESTADOS.ENTREGADO, fecha: creado + 480000 },
          ]),
        ],
      })
    }
  }
  guardar([...ejemplo, ...leer()])
}
