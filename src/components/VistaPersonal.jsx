import { useState } from 'react'
import { ESTADOS, ESTILO_ESTADO } from '../data'
import { cambiarEstado, cancelarPedido, usePedidos } from '../store'
import { dinero, esHoy, haceCuanto, imagenDe, useReloj } from '../util'
import CobroCaja from './CobroCaja'

// Siguiente acción para cada estado del pedido
const ACCION = {
  [ESTADOS.PENDIENTE_PAGO]: { txt: '💵 Cobrar', sig: null },
  [ESTADOS.EN_COLA]: { txt: 'Empezar a preparar', sig: ESTADOS.PREPARANDO },
  [ESTADOS.PREPARANDO]: { txt: 'Marcar como listo', sig: ESTADOS.LISTO },
  [ESTADOS.LISTO]: { txt: 'Entregar', sig: ESTADOS.ENTREGADO },
}

const COLUMNAS = [ESTADOS.PENDIENTE_PAGO, ESTADOS.EN_COLA, ESTADOS.PREPARANDO, ESTADOS.LISTO]
const MOTIVOS = ['El cliente no llegó a pagar', 'El cliente lo pidió', 'Producto agotado', 'Pedido duplicado']

function Indicador({ titulo, valor, icono, tono }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-cafe-200/70">
      <span className={`grid h-11 w-11 place-items-center rounded-xl text-xl ${tono}`}>{icono}</span>
      <div>
        <p className="text-2xl font-extrabold leading-none text-cafe-950">{valor}</p>
        <p className="mt-1 text-xs text-cafe-500">{titulo}</p>
      </div>
    </div>
  )
}

function Tarjeta({ p, ahora, onCobrar }) {
  const [cancelando, setCancelando] = useState(false)
  const accion = ACCION[p.estado]
  const puedeCancelar = [ESTADOS.PENDIENTE_PAGO, ESTADOS.EN_COLA].includes(p.estado)

  return (
    <article className="animar-entrada rounded-2xl bg-white p-4 shadow-sm ring-1 ring-cafe-200/60">
      <div className="flex items-start justify-between">
        <span className="text-2xl font-black tracking-tight text-cafe-900">{p.turno}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${
            p.metodoPago === 'en_linea' ? 'bg-violet-50 text-violet-700 ring-violet-200' : 'bg-orange-50 text-orange-700 ring-orange-200'
          }`}
        >
          {p.metodoPago === 'en_linea' ? '💳 En línea' : '🏪 Caja'}
        </span>
      </div>
      <p className="mt-0.5 text-xs text-cafe-500">
        {p.alumno} · {p.matricula} · {haceCuanto(p.creado, ahora)}
      </p>
      <ul className="my-3 space-y-0.5 text-sm text-cafe-800">
        {p.items.map((i) => (
          <li key={i.id} className="flex items-center gap-2">
            <img src={imagenDe(i)} alt="" className="h-6 w-6" />
            <span>
              <b>{i.cantidad}×</b> {i.nombre}
            </span>
          </li>
        ))}
      </ul>
      {p.nota && <p className="mb-3 rounded-lg bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">📝 {p.nota}</p>}
      <div className="mb-2 flex items-center justify-between text-[11px] text-cafe-500">
        <span>{p.recibido != null ? `Recibido ${dinero(p.recibido)} · Cambio ${dinero(p.cambio)}` : ''}</span>
        <span className="text-sm font-bold text-cafe-900">{dinero(p.total)}</span>
      </div>

      {cancelando ? (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-red-700">¿Por qué se cancela?</p>
          {MOTIVOS.map((m) => (
            <button key={m} onClick={() => cancelarPedido(p.id, m)} className="block w-full rounded-lg bg-red-50 px-2 py-1.5 text-left text-xs text-red-700 hover:bg-red-100">
              {m}
            </button>
          ))}
          <button onClick={() => setCancelando(false)} className="w-full py-1 text-xs font-semibold text-cafe-500">
            No cancelar
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={() => (accion.sig ? cambiarEstado(p.id, accion.sig) : onCobrar(p))}
            className={`flex-1 rounded-xl py-2 text-xs font-bold text-white transition active:scale-[.98] ${
              accion.sig ? 'bg-cafe-900 hover:bg-cafe-700' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {accion.txt} {accion.sig && '→'}
          </button>
          {puedeCancelar && (
            <button onClick={() => setCancelando(true)} title="Cancelar pedido" aria-label="Cancelar pedido" className="rounded-xl px-3 text-xs font-bold text-red-600 ring-1 ring-red-200 hover:bg-red-50">
              ✕
            </button>
          )}
        </div>
      )}
    </article>
  )
}

export default function VistaPersonal() {
  const pedidos = usePedidos()
  const ahora = useReloj()
  const [cobrando, setCobrando] = useState(null)
  const [aviso, setAviso] = useState('')

  const hoy = pedidos.filter((p) => esHoy(p.creado))
  const cuenta = (e) => hoy.filter((p) => p.estado === e).length
  const cobrado = hoy.filter((p) => p.pagado && p.estado !== ESTADOS.CANCELADO).reduce((s, p) => s + p.total, 0)

  const cerrarCobro = (ok) => {
    if (ok) {
      setAviso(`Turno ${cobrando.turno} pagado. Ya está en la cola de preparación.`)
      setTimeout(() => setAviso(''), 3500)
    }
    setCobrando(null)
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-cafe-500">Panel del personal</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl tracking-tight text-cafe-900">Cola de pedidos</h1>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador titulo="Por cobrar en caja" valor={cuenta(ESTADOS.PENDIENTE_PAGO)} icono="💵" tono="bg-stone-100" />
        <Indicador titulo="En cola / preparando" valor={cuenta(ESTADOS.EN_COLA) + cuenta(ESTADOS.PREPARANDO)} icono="☕" tono="bg-amber-50" />
        <Indicador titulo="Entregados hoy" valor={cuenta(ESTADOS.ENTREGADO)} icono="🎉" tono="bg-emerald-50" />
        <Indicador titulo="Cobrado hoy" valor={dinero(cobrado)} icono="💰" tono="bg-cafe-100" />
      </div>

      {aviso && (
        <p className="animar-entrada mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">✓ {aviso}</p>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNAS.map((col) => {
          const lista = pedidos.filter((p) => p.estado === col)
          const estilo = ESTILO_ESTADO[col]
          return (
            <section key={col} className="flex flex-col rounded-3xl bg-cafe-100/60 p-3 ring-1 ring-cafe-200/60">
              <h3 className={`mb-3 flex items-center justify-between border-b-2 px-1 pb-2 text-sm font-bold text-cafe-800 ${estilo.encabezado}`}>
                <span className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${estilo.punto}`} />
                  {col}
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs text-cafe-600">{lista.length}</span>
              </h3>
              <div className="flex-1 space-y-3">
                {lista.map((p) => (
                  <Tarjeta key={p.id} p={p} ahora={ahora} onCobrar={setCobrando} />
                ))}
                {lista.length === 0 && (
                  <p className="rounded-2xl border-2 border-dashed border-cafe-200 py-6 text-center text-xs text-cafe-400">Sin pedidos</p>
                )}
              </div>
            </section>
          )
        })}
      </div>

      {cobrando && <CobroCaja pedido={cobrando} onCerrar={cerrarCobro} />}
    </div>
  )
}
