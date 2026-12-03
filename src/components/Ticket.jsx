import { ESTADOS, ESTILO_ESTADO, FLUJO } from '../data'
import { minutosEstimados, usePedidos } from '../store'
import { dinero, imagenDe } from '../util'

function Progreso({ estado }) {
  const actual = FLUJO.indexOf(estado)
  const etiquetas = ['En cola', 'Preparando', 'Listo', 'Entregado']
  return (
    <ol className="grid grid-cols-4 gap-2">
      {etiquetas.map((e, i) => {
        const hecho = actual >= i
        return (
          <li key={e} className="text-center">
            <div className={`h-1.5 rounded-full transition-all duration-500 ${hecho ? 'bg-emerald-500' : 'bg-cafe-100'}`} />
            <p className={`mt-1.5 text-[11px] font-semibold ${hecho ? 'text-emerald-700' : 'text-cafe-400'}`}>{e}</p>
          </li>
        )
      })}
    </ol>
  )
}

export default function Ticket({ pedidoId, onNuevo }) {
  const pedidos = usePedidos()
  const pedido = pedidos.find((p) => p.id === pedidoId)
  if (!pedido) return null

  const activos = [ESTADOS.EN_COLA, ESTADOS.PREPARANDO]
  const delante = pedidos.filter((p) => activos.includes(p.estado) && p.creado < pedido.creado).length
  const minutos = minutosEstimados(pedido, pedidos)
  const estilo = ESTILO_ESTADO[pedido.estado]
  const listo = pedido.estado === ESTADOS.LISTO

  return (
    <div className="mx-auto max-w-sm">
      <div className={`overflow-hidden rounded-3xl bg-white shadow-xl ring-1 transition ${listo ? 'ring-4 ring-emerald-400' : 'ring-cafe-200/70'}`}>
        <div className={`fijo px-6 pb-8 pt-6 text-center text-white ${listo ? 'bg-gradient-to-br from-emerald-500 to-emerald-700' : pedido.estado === ESTADOS.CANCELADO ? 'bg-gradient-to-br from-red-500 to-red-700' : 'bg-gradient-to-br from-cafe-800 to-cafe-950'}`}>
          <p className="text-sm text-white/80">Hola {pedido.alumno}, tu turno es</p>
          <p className="mt-1 text-6xl font-black tracking-tight sm:text-7xl">{pedido.turno}</p>
          <span className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${estilo.chip}`}>
            {estilo.icono} {pedido.estado}
          </span>
        </div>

        <div className="ticket-corte border-t-2 border-dashed border-cafe-200 px-6 pb-6 pt-6">
          {![ESTADOS.PENDIENTE_PAGO, ESTADOS.CANCELADO].includes(pedido.estado) && <Progreso estado={pedido.estado} />}

          {activos.includes(pedido.estado) && (
            <div className="mt-5 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl bg-cafe-50 p-3">
                <p className="text-2xl font-extrabold text-cafe-900">{delante}</p>
                <p className="text-[11px] text-cafe-500">pedidos antes del tuyo</p>
              </div>
              <div className="rounded-2xl bg-cafe-50 p-3">
                <p className="text-2xl font-extrabold text-cafe-900">~{minutos}<span className="text-sm"> min</span></p>
                <p className="text-[11px] text-cafe-500">tiempo estimado</p>
              </div>
            </div>
          )}
          {pedido.estado === ESTADOS.PENDIENTE_PAGO && (
            <p className="rounded-2xl bg-amber-50 p-4 text-center text-sm text-amber-900 ring-1 ring-amber-200">
              💵 Pasa a caja a pagar <b>{dinero(pedido.total)}</b> para que tu pedido entre a la cola.
            </p>
          )}
          {listo && <p className="mt-5 animate-pulse text-center font-bold text-emerald-700">¡Tu café está listo! Pasa a la barra 🎉</p>}
          {pedido.estado === ESTADOS.CANCELADO && (
            <p className="rounded-2xl bg-red-50 p-4 text-center text-sm text-red-800 ring-1 ring-red-200">
              Tu pedido fue cancelado{pedido.motivoCancelacion ? `: ${pedido.motivoCancelacion.toLowerCase()}` : ''}.
              {pedido.metodoPago === 'en_linea' && ' Se te reembolsará el pago.'}
            </p>
          )}
          {pedido.nota && <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-200">📝 {pedido.nota}</p>}

          <ul className="mt-5 space-y-1.5 text-sm">
            {pedido.items.map((i) => (
              <li key={i.id} className="flex justify-between text-cafe-700">
                <span className="flex items-center gap-2"><img src={imagenDe(i)} alt="" className="h-6 w-6" /> {i.cantidad} × {i.nombre}</span>
                <span>{dinero(i.precio * i.cantidad)}</span>
              </li>
            ))}
            <li className="flex justify-between border-t border-cafe-100 pt-2 font-bold">
              <span>Total · {pedido.metodoPago === 'en_linea' ? 'pagado en línea' : 'pago en caja'}</span>
              <span>{dinero(pedido.total)}</span>
            </li>
            {pedido.recibido != null && (
              <li className="flex justify-between text-xs text-cafe-500">
                <span>Recibido {dinero(pedido.recibido)}</span>
                <span>Cambio {dinero(pedido.cambio)}</span>
              </li>
            )}
          </ul>
          <p className="mt-4 text-center font-mono text-[10px] tracking-widest text-cafe-300">
            {pedido.matricula} · {new Date(pedido.creado).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      <button onClick={onNuevo} className="mt-5 w-full rounded-2xl bg-white py-3 text-sm font-bold text-cafe-800 ring-1 ring-cafe-200 transition hover:ring-cafe-400">
        Hacer otro pedido
      </button>
    </div>
  )
}
