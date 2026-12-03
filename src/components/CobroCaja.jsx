import { useState } from 'react'
import { DENOMINACIONES } from '../data'
import { cobrarEnCaja } from '../store'
import { dinero } from '../util'

// Ventana para cobrar en caja: se captura cuánto dio el cliente y se calcula el cambio
export default function CobroCaja({ pedido, onCerrar }) {
  const [recibido, setRecibido] = useState('')
  const monto = parseFloat(recibido) || 0
  const cambio = monto - pedido.total
  const alcanza = monto >= pedido.total

  const cobrar = (e) => {
    e.preventDefault()
    if (cobrarEnCaja(pedido.id, monto)) onCerrar(true)
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-cafe-950/60 p-4 backdrop-blur-sm" onClick={() => onCerrar(false)}>
      <form
        onSubmit={cobrar}
        onClick={(e) => e.stopPropagation()}
        className="animar-entrada w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="fijo bg-gradient-to-br from-cafe-800 to-cafe-950 px-6 py-5 text-white">
          <p className="text-sm text-cafe-200">Cobro en caja · {pedido.alumno}</p>
          <div className="mt-1 flex items-end justify-between">
            <span className="text-3xl font-black">{pedido.turno}</span>
            <span className="text-right">
              <span className="block text-xs text-cafe-300">Total a pagar</span>
              <span className="text-3xl font-extrabold text-crema">{dinero(pedido.total)}</span>
            </span>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <label className="block text-xs font-semibold uppercase tracking-wide text-cafe-600">
            ¿Cuánto entregó el cliente?
            <div className="mt-1 flex items-center rounded-2xl bg-cafe-50 px-4 ring-1 ring-cafe-200 focus-within:ring-2 focus-within:ring-cafe-600">
              <span className="text-2xl font-bold text-cafe-400">$</span>
              <input
                autoFocus
                inputMode="decimal"
                value={recibido}
                onChange={(e) => setRecibido(e.target.value.replace(/[^\d.]/g, ''))}
                placeholder="0.00"
                className="w-full bg-transparent px-2 py-3 text-3xl font-extrabold text-cafe-950 outline-none"
              />
            </div>
          </label>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setRecibido(String(pedido.total))} className="rounded-xl bg-cafe-900 px-3 py-1.5 text-sm font-bold text-white">
              Exacto
            </button>
            {DENOMINACIONES.filter((d) => d >= pedido.total).map((d) => (
              <button key={d} type="button" onClick={() => setRecibido(String(d))} className="rounded-xl bg-cafe-100 px-3 py-1.5 text-sm font-bold text-cafe-800 hover:bg-cafe-200">
                ${d}
              </button>
            ))}
          </div>

          <div
            className={`rounded-2xl p-4 text-center ring-1 ${
              !recibido ? 'bg-cafe-50 ring-cafe-200' : alcanza ? 'bg-emerald-50 ring-emerald-200' : 'bg-red-50 ring-red-200'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-cafe-500">{!recibido || alcanza ? 'Cambio a entregar' : 'Falta'}</p>
            <p className={`text-4xl font-black ${!recibido ? 'text-cafe-300' : alcanza ? 'text-emerald-700' : 'text-red-600'}`}>
              {dinero(Math.abs(recibido ? cambio : 0))}
            </p>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => onCerrar(false)} className="flex-1 rounded-2xl py-3 text-sm font-bold text-cafe-600 ring-1 ring-cafe-200 hover:bg-cafe-50">
              Cancelar
            </button>
            <button
              disabled={!alcanza}
              className="flex-1 rounded-2xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-cafe-200 disabled:shadow-none"
            >
              Pagar ✓
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
