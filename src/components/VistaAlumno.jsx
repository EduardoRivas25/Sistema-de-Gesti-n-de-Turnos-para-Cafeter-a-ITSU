import { useState } from 'react'
import Menu from './Menu'
import Carrito from './Carrito'
import Pago from './Pago'
import Ticket from './Ticket'

const PASOS = ['Elige', 'Paga', 'Recoge']

function Pasos({ actual }) {
  return (
    <ol className="mx-auto mb-6 flex max-w-md items-center sm:mb-8">
      {PASOS.map((p, i) => (
        <li key={p} className="flex flex-1 items-center last:flex-none">
          <div className="flex items-center gap-2">
            <span
              className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold transition ${
                i < actual ? 'bg-emerald-500 text-white' : i === actual ? 'bg-cafe-900 text-white ring-4 ring-cafe-200' : 'bg-cafe-100 text-cafe-400'
              }`}
            >
              {i < actual ? '✓' : i + 1}
            </span>
            <span className={`text-xs font-semibold sm:text-sm ${i <= actual ? 'text-cafe-900' : 'text-cafe-400'}`}>{p}</span>
          </div>
          {i < PASOS.length - 1 && <div className={`mx-3 h-0.5 flex-1 rounded ${i < actual ? 'bg-emerald-400' : 'bg-cafe-200'}`} />}
        </li>
      ))}
    </ol>
  )
}

// Flujo del alumno: menú -> pago -> ticket con turno
export default function VistaAlumno() {
  const [carrito, setCarrito] = useState([])
  const [paso, setPaso] = useState('menu') // 'menu' | 'pago' | 'ticket'
  const [pedido, setPedido] = useState(null)

  const agregar = (producto) =>
    setCarrito((c) => {
      const existe = c.find((i) => i.id === producto.id)
      if (existe) return c.map((i) => (i.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i))
      return [...c, { id: producto.id, nombre: producto.nombre, precio: producto.precio, emoji: producto.emoji, imagen: producto.imagen, cantidad: 1 }]
    })

  const quitar = (id) =>
    setCarrito((c) => c.map((i) => (i.id === id ? { ...i, cantidad: i.cantidad - 1 } : i)).filter((i) => i.cantidad > 0))

  const indice = { menu: 0, pago: 1, ticket: 2 }[paso]
  const piezas = carrito.reduce((s, i) => s + i.cantidad, 0)
  const total = carrito.reduce((s, i) => s + i.precio * i.cantidad, 0)

  return (
    <div>
      <Pasos actual={indice} />

      {paso === 'ticket' && pedido && (
        <Ticket
          pedidoId={pedido.id}
          onNuevo={() => {
            setCarrito([])
            setPedido(null)
            setPaso('menu')
          }}
        />
      )}

      {paso === 'pago' && (
        <Pago
          carrito={carrito}
          onVolver={() => setPaso('menu')}
          onPagado={(p) => {
            setPedido(p)
            setPaso('ticket')
          }}
        />
      )}

      {paso === 'menu' && (
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <Menu carrito={carrito} onAgregar={agregar} />
          <Carrito carrito={carrito} onAgregar={agregar} onQuitar={quitar} onPagar={() => setPaso('pago')} />
        </div>
      )}

      {/* Botón flotante del pedido en celular y tableta */}
      {paso === 'menu' && piezas > 0 && (
        <button
          onClick={() => document.getElementById('carrito')?.scrollIntoView({ behavior: 'smooth' })}
          className="fijo animar-entrada fixed inset-x-4 bottom-24 z-20 flex items-center justify-between rounded-2xl bg-cafe-900 px-5 py-3.5 font-bold text-white shadow-2xl shadow-cafe-950/40 md:bottom-6 lg:hidden"
        >
          <span className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-crema text-sm text-cafe-950">{piezas}</span>
            Ver mi pedido
          </span>
          <span>${total.toFixed(2)} →</span>
        </button>
      )}
    </div>
  )
}
