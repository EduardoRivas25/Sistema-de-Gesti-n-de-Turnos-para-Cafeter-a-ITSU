import { useState } from 'react'
import { INDICACIONES } from '../data'
import { crearPedido } from '../store'
import { dinero } from '../util'

// Pago SIMULADO: no se conecta a ninguna pasarela real.
// Tarjeta de prueba rechazada: 4000 0000 0000 0002
const formatoTarjeta = (v) =>
  v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()

const formatoVence = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

function TarjetaVista({ numero, nombre, vence }) {
  const relleno = (numero + ' •••• •••• •••• ••••').slice(0, 19)
  return (
    <div className="fijo relative h-44 overflow-hidden rounded-2xl bg-gradient-to-br from-cafe-700 via-cafe-900 to-cafe-950 p-5 text-white shadow-xl">
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-crema/20" />
      <div className="absolute -bottom-16 -left-8 h-40 w-40 rounded-full bg-white/5" />
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="h-7 w-10 rounded-md bg-gradient-to-br from-yellow-200 to-yellow-500" />
          <span className="text-xs font-bold tracking-widest text-cafe-200">ITSU PAY</span>
        </div>
        <p className="font-mono text-xl tracking-widest">{relleno}</p>
        <div className="flex justify-between text-xs uppercase">
          <span className="truncate">{nombre || 'Nombre del alumno'}</span>
          <span>{vence || 'MM/AA'}</span>
        </div>
      </div>
    </div>
  )
}

export default function Pago({ carrito, onVolver, onPagado }) {
  const total = carrito.reduce((s, i) => s + i.precio * i.cantidad, 0)
  const [form, setForm] = useState({ alumno: '', matricula: '', tarjeta: '', vence: '', cvv: '', nota: '' })
  const [metodo, setMetodo] = useState('en_linea')
  const [error, setError] = useState('')
  const [procesando, setProcesando] = useState(false)

  const set = (campo, fmt = (v) => v) => (e) => setForm({ ...form, [campo]: fmt(e.target.value) })

  const validar = () => {
    if (!form.alumno.trim()) return 'Escribe tu nombre.'
    if (!/^\d{8,10}$/.test(form.matricula)) return 'La matrícula debe tener de 8 a 10 dígitos.'
    if (metodo === 'en_linea') {
      const num = form.tarjeta.replace(/\s/g, '')
      if (!/^\d{16}$/.test(num)) return 'El número de tarjeta debe tener 16 dígitos.'
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.vence)) return 'La fecha debe tener formato MM/AA.'
      if (!/^\d{3}$/.test(form.cvv)) return 'El CVV debe tener 3 dígitos.'
    }
    return ''
  }

  const pagar = (e) => {
    e.preventDefault()
    const msg = validar()
    setError(msg)
    if (msg) return
    setProcesando(true)
    setTimeout(() => {
      setProcesando(false)
      if (metodo === 'en_linea' && form.tarjeta.replace(/\s/g, '') === '4000000000000002') {
        setError('Pago rechazado por el banco (simulado). Intenta con otra tarjeta.')
        return
      }
      const pedido = crearPedido({
        alumno: form.alumno.trim(),
        matricula: form.matricula,
        items: carrito,
        metodoPago: metodo,
        nota: form.nota.trim(),
      })
      onPagado(pedido)
    }, 1200)
  }

  const input =
    'mt-1 w-full rounded-xl border-0 bg-cafe-50 px-3.5 py-2.5 text-sm ring-1 ring-cafe-200 outline-none transition placeholder:text-cafe-300 focus:bg-white focus:ring-2 focus:ring-cafe-600'
  const etiqueta = 'text-xs font-semibold uppercase tracking-wide text-cafe-600'

  return (
    <form onSubmit={pagar} className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[1fr_320px]">
      <div className="space-y-6 rounded-3xl bg-white p-5 shadow-sm sm:p-6 ring-1 ring-cafe-200/70">
        <div>
          <h2 className="text-xl font-bold text-cafe-900">Tus datos</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={etiqueta}>
              Nombre
              <input className={input} value={form.alumno} onChange={set('alumno')} placeholder="Ana López" />
            </label>
            <label className={etiqueta}>
              Matrícula
              <input className={input} inputMode="numeric" value={form.matricula} onChange={set('matricula', (v) => v.replace(/\D/g, '').slice(0, 10))} placeholder="21040123" />
            </label>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-cafe-900">Indicaciones <span className="text-sm font-medium text-cafe-400">(opcional)</span></h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {INDICACIONES.map((ind) => {
              const activa = form.nota.split(', ').includes(ind)
              return (
                <button
                  type="button"
                  key={ind}
                  onClick={() => {
                    const lista = form.nota ? form.nota.split(', ').filter(Boolean) : []
                    setForm({ ...form, nota: (activa ? lista.filter((x) => x !== ind) : [...lista, ind]).join(', ') })
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${activa ? 'bg-cafe-900 text-white ring-cafe-900' : 'text-cafe-700 ring-cafe-200 hover:ring-cafe-400'}`}
                >
                  {activa ? '✓ ' : ''}{ind}
                </button>
              )
            })}
          </div>
          <input className={`${input} mt-3`} value={form.nota} onChange={set('nota', (v) => v.slice(0, 80))} placeholder="Ej. sin azúcar, poca espuma…" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-cafe-900">Forma de pago</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ['en_linea', '💳', 'En línea', 'Tarjeta de débito o crédito'],
              ['en_caja', '🏪', 'En caja', 'Efectivo al recoger'],
            ].map(([id, ico, txt, sub]) => (
              <button
                type="button"
                key={id}
                onClick={() => setMetodo(id)}
                className={`flex items-center gap-3 rounded-2xl p-3 text-left ring-1 transition ${
                  metodo === id ? 'bg-cafe-50 ring-2 ring-cafe-800' : 'ring-cafe-200 hover:ring-cafe-400'
                }`}
              >
                <span className="text-2xl">{ico}</span>
                <span>
                  <span className="block text-sm font-bold">{txt}</span>
                  <span className="block text-xs text-cafe-500">{sub}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {metodo === 'en_linea' ? (
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
            <div className="sm:col-span-2">
              <TarjetaVista numero={form.tarjeta} nombre={form.alumno} vence={form.vence} />
            </div>
            <label className={`${etiqueta} sm:col-span-2`}>
              Número de tarjeta
              <input className={`${input} font-mono`} inputMode="numeric" value={form.tarjeta} onChange={set('tarjeta', formatoTarjeta)} placeholder="4242 4242 4242 4242" />
            </label>
            <label className={etiqueta}>
              Vence
              <input className={input} inputMode="numeric" value={form.vence} onChange={set('vence', formatoVence)} placeholder="12/28" />
            </label>
            <label className={etiqueta}>
              CVV
              <input className={input} inputMode="numeric" value={form.cvv} onChange={set('cvv', (v) => v.replace(/\D/g, '').slice(0, 3))} placeholder="123" />
            </label>
          </div>
        ) : (
          <div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
            <span className="text-xl">ℹ️</span>
            <p>Recibirás tu turno ahora. Pasa a caja: el personal captura cuánto le das, te entrega tu cambio y tu pedido entra a la cola de preparación.</p>
          </div>
        )}

        {error && (
          <p className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
            ⚠️ {error}
          </p>
        )}
      </div>

      <aside className="h-fit space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-cafe-200/70 md:sticky md:top-24">
        <h2 className="text-lg font-bold text-cafe-900">Resumen</h2>
        <ul className="space-y-2 text-sm">
          {carrito.map((i) => (
            <li key={i.id} className="flex justify-between">
              <span className="flex items-center gap-2">
                <img src={i.imagen} alt="" className="h-7 w-7" /> {i.cantidad} × {i.nombre}
              </span>
              <span className="font-medium">{dinero(i.precio * i.cantidad)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-dashed border-cafe-200 pt-3 text-lg font-extrabold">
          <span>Total</span>
          <span>{dinero(total)}</span>
        </div>
        <button
          disabled={procesando}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-cafe-900 py-3 font-bold text-white shadow-lg shadow-cafe-900/20 transition hover:bg-cafe-800 disabled:opacity-60"
        >
          {procesando && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {procesando ? 'Procesando…' : metodo === 'en_linea' ? `Pagar ${dinero(total)}` : 'Obtener turno'}
        </button>
        <button type="button" onClick={onVolver} className="w-full rounded-2xl py-2 text-sm font-semibold text-cafe-600 hover:bg-cafe-50">
          ← Volver al menú
        </button>
        <p className="text-center text-[11px] text-cafe-400">🔒 Pago simulado. No ingreses datos reales.</p>
      </aside>
    </form>
  )
}
