import { ESTADOS } from '../data'
import { usePedidos } from '../store'
import { useReloj } from '../util'

// Pantalla pública (TV de la cafetería) con los turnos
export default function PantallaTurnos() {
  const pedidos = usePedidos()
  const ahora = useReloj(1000)
  const preparando = pedidos.filter((p) => [ESTADOS.EN_COLA, ESTADOS.PREPARANDO].includes(p.estado))
  const listos = pedidos.filter((p) => p.estado === ESTADOS.LISTO)

  return (
    <div className="fijo overflow-hidden rounded-[2rem] bg-cafe-950 p-5 text-white shadow-2xl sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
        <div className="flex items-center gap-3">
          <img src="/img/capuchino.svg" alt="" className="h-12 w-12 sm:h-14 sm:w-14" />
          <div>
            <p className="text-xl font-extrabold tracking-tight sm:text-2xl">Cafetería ITSU</p>
            <p className="text-sm text-cafe-300">Revisa tu turno en pantalla</p>
          </div>
        </div>
        <p className="text-2xl font-extrabold tabular-nums text-crema sm:text-4xl">
          {new Date(ahora).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-5">
        <section className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 md:col-span-2">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-bold uppercase tracking-widest text-amber-300">
            <span className="h-3 w-3 animate-pulse rounded-full bg-amber-400" /> En preparación
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {preparando.map((p) => (
              <span key={p.id} className="animar-entrada rounded-2xl bg-white/10 py-3 text-center text-2xl font-black sm:text-3xl tracking-tight">
                {p.turno}
              </span>
            ))}
          </div>
          {preparando.length === 0 && <p className="text-cafe-400">Sin pedidos en preparación</p>}
        </section>

        <section className="rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 shadow-lg shadow-emerald-900/40 md:col-span-3">
          <h2 className="mb-5 text-lg font-bold uppercase tracking-widest text-emerald-100">¡Listos para recoger!</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {listos.map((p) => (
              <div key={p.id} className="animar-entrada rounded-2xl bg-white py-5 text-center text-emerald-800 shadow-xl">
                <p className="text-4xl font-black tracking-tight sm:text-5xl">{p.turno}</p>
                <p className="mt-1 truncate px-2 text-xs font-semibold text-emerald-600">{p.alumno}</p>
              </div>
            ))}
          </div>
          {listos.length === 0 && <p className="text-emerald-200">Aún no hay pedidos listos</p>}
        </section>
      </div>
    </div>
  )
}
