import { useMemo, useState } from 'react'
import { ESTADOS, ESTILO_ESTADO } from '../data'
import { borrarTodo, cargarEjemplo, exportarCSV, usePedidos } from '../store'
import { dinero, fechaHora, imagenDe } from '../util'

const PERIODOS = [
  ['hoy', 'Hoy', 1],
  ['7d', '7 días', 7],
  ['todo', 'Todo', Infinity],
]

function Resumen({ titulo, valor, sub }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-cafe-200/70">
      <p className="text-xs font-semibold uppercase tracking-wide text-cafe-500">{titulo}</p>
      <p className="mt-1 text-2xl font-extrabold text-cafe-950">{valor}</p>
      {sub && <p className="text-xs text-cafe-500">{sub}</p>}
    </div>
  )
}

function Detalle({ p, onCerrar }) {
  const estilo = ESTILO_ESTADO[p.estado]
  return (
    <aside className="animar-entrada h-fit space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-cafe-200/70 lg:sticky lg:top-24">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-3xl font-black text-cafe-900">{p.turno}</p>
          <p className="text-xs text-cafe-500">{fechaHora(p.creado)}</p>
        </div>
        <button onClick={onCerrar} aria-label="Cerrar detalle" className="rounded-full px-2 text-lg text-cafe-400 hover:bg-cafe-50">✕</button>
      </div>
      <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ring-1 ${estilo.chip}`}>
        {estilo.icono} {p.estado}
      </span>
      <div className="text-sm">
        <p className="font-semibold">{p.alumno}</p>
        <p className="text-cafe-500">Matrícula {p.matricula}</p>
      </div>
      <ul className="space-y-1.5 border-t border-cafe-100 pt-3 text-sm">
        {p.items.map((i) => (
          <li key={i.id} className="flex items-center justify-between">
            <span className="flex items-center gap-2"><img src={imagenDe(i)} alt="" className="h-6 w-6" /> {i.cantidad} × {i.nombre}</span>
            <span>{dinero(i.precio * i.cantidad)}</span>
          </li>
        ))}
        <li className="flex justify-between border-t border-cafe-100 pt-2 font-bold">
          <span>Total</span>
          <span>{dinero(p.total)}</span>
        </li>
      </ul>
      <div className="rounded-2xl bg-cafe-50 p-3 text-xs text-cafe-700">
        <p><b>Pago:</b> {p.metodoPago === 'en_linea' ? 'En línea (tarjeta)' : 'En caja (efectivo)'}{!p.pagado && ' · sin pagar'}</p>
        {p.recibido != null && <p><b>Recibido:</b> {dinero(p.recibido)} · <b>Cambio:</b> {dinero(p.cambio)}</p>}
        {p.nota && <p><b>Indicaciones:</b> {p.nota}</p>}
        {p.motivoCancelacion && <p className="text-red-700"><b>Motivo de cancelación:</b> {p.motivoCancelacion}</p>}
      </div>
      {p.historial?.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-cafe-500">Bitácora</p>
          <ol className="space-y-2 border-l-2 border-cafe-100 pl-4">
            {p.historial.map((h, k) => (
              <li key={k} className="relative text-xs">
                <span className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ${ESTILO_ESTADO[h.estado]?.punto ?? 'bg-cafe-300'}`} />
                <b>{h.estado}</b> <span className="text-cafe-500">· {new Date(h.fecha).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </aside>
  )
}

export default function Historial() {
  const pedidos = usePedidos()
  const [texto, setTexto] = useState('')
  const [estado, setEstado] = useState('Todos')
  const [metodo, setMetodo] = useState('Todos')
  const [periodo, setPeriodo] = useState('7d')
  const [sel, setSel] = useState(null)

  const lista = useMemo(() => {
    const dias = PERIODOS.find((x) => x[0] === periodo)[2]
    const desde = new Date()
    desde.setHours(0, 0, 0, 0)
    desde.setDate(desde.getDate() - (dias - 1))
    const q = texto.trim().toLowerCase()
    return pedidos
      .filter((p) => dias === Infinity || p.creado >= desde.getTime())
      .filter((p) => estado === 'Todos' || p.estado === estado)
      .filter((p) => metodo === 'Todos' || p.metodoPago === metodo)
      .filter((p) => !q || [p.turno, p.alumno, p.matricula].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => b.creado - a.creado)
  }, [pedidos, texto, estado, metodo, periodo])

  const validos = lista.filter((p) => p.pagado && p.estado !== ESTADOS.CANCELADO)
  const ventas = validos.reduce((s, p) => s + p.total, 0)
  const conteo = {}
  validos.forEach((p) => p.items.forEach((i) => (conteo[i.nombre] = (conteo[i.nombre] ?? 0) + i.cantidad)))
  const top = Object.entries(conteo).sort((a, b) => b[1] - a[1])[0]
  const seleccionado = pedidos.find((p) => p.id === sel)

  const control = 'rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-cafe-200 outline-none focus:ring-2 focus:ring-cafe-600'

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-cafe-500">Administración</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-cafe-900 sm:text-3xl">Historial de pedidos</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => exportarCSV(lista)} disabled={!lista.length} className="rounded-xl bg-cafe-900 px-3 py-2 text-sm font-bold text-white hover:bg-cafe-800 disabled:opacity-40">
            ⬇ Exportar a Excel
          </button>
          <button onClick={cargarEjemplo} className="rounded-xl px-3 py-2 text-sm font-semibold text-cafe-700 ring-1 ring-cafe-200 hover:bg-white">
            + Datos de ejemplo
          </button>
          <button
            onClick={() => confirm('¿Borrar TODOS los pedidos guardados?') && (borrarTodo(), setSel(null))}
            className="rounded-xl px-3 py-2 text-sm font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50"
          >
            Borrar todo
          </button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Resumen titulo="Pedidos" valor={lista.length} sub={`${lista.filter((p) => p.estado === ESTADOS.CANCELADO).length} cancelados`} />
        <Resumen titulo="Ventas" valor={dinero(ventas)} sub={`${validos.filter((p) => p.metodoPago === 'en_caja').length} cobrados en caja`} />
        <Resumen titulo="Ticket promedio" valor={dinero(validos.length ? ventas / validos.length : 0)} />
        <Resumen titulo="Más vendido" valor={top ? top[0] : '—'} sub={top ? `${top[1]} piezas` : ''} />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="🔍 Buscar turno, nombre o matrícula" className={`${control} w-full sm:w-auto sm:min-w-60 sm:flex-1`} />
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className={control} aria-label="Filtrar por estado">
          <option>Todos</option>
          {Object.values(ESTADOS).map((e) => <option key={e}>{e}</option>)}
        </select>
        <select value={metodo} onChange={(e) => setMetodo(e.target.value)} className={control} aria-label="Filtrar por forma de pago">
          <option value="Todos">Todas las formas de pago</option>
          <option value="en_linea">En línea</option>
          <option value="en_caja">En caja</option>
        </select>
        <div className="flex rounded-xl bg-cafe-100 p-1">
          {PERIODOS.map(([id, txt]) => (
            <button key={id} onClick={() => setPeriodo(id)} className={`rounded-lg px-3 py-1 text-sm font-semibold ${periodo === id ? 'bg-white text-cafe-900 shadow-sm' : 'text-cafe-600'}`}>
              {txt}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid gap-5 ${seleccionado ? 'lg:grid-cols-[1fr_340px]' : ''}`}>
        <div className="overflow-x-auto rounded-3xl bg-white shadow-sm ring-1 ring-cafe-200/70">
          <table className="w-full text-left text-sm">
            <thead className="fijo bg-cafe-900 text-xs uppercase tracking-wide text-white">
              <tr>
                <th className="px-4 py-3">Turno</th>
                <th className="hidden px-4 py-3 sm:table-cell">Fecha</th>
                <th className="px-4 py-3">Alumno</th>
                <th className="hidden px-4 py-3 md:table-cell">Productos</th>
                <th className="hidden px-4 py-3 lg:table-cell">Pago</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cafe-100">
              {lista.map((p) => (
                <tr key={p.id} onClick={() => setSel(p.id)} className={`cursor-pointer transition hover:bg-cafe-50 ${sel === p.id ? 'bg-cafe-50' : ''}`}>
                  <td className="whitespace-nowrap px-4 py-3 font-black text-cafe-900">{p.turno}</td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-cafe-600 sm:table-cell">{fechaHora(p.creado)}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{p.alumno}</p>
                    <p className="text-xs text-cafe-500">{p.matricula}</p>
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <div className="flex -space-x-1.5">
                      {p.items.map((i) => <img key={i.id} src={imagenDe(i)} alt={i.nombre} title={`${i.cantidad} × ${i.nombre}`} className="h-7 w-7 rounded-full bg-cafe-50 p-0.5 ring-2 ring-white" />)}
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-xs lg:table-cell">{p.metodoPago === 'en_linea' ? '💳 En línea' : '🏪 Caja'}</td>
                  <td className="px-4 py-3 text-right font-bold">{dinero(p.total)}</td>
                  <td className="px-4 py-3">
                    <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${ESTILO_ESTADO[p.estado].chip}`}>{p.estado}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {lista.length === 0 && (
            <div className="py-14 text-center text-sm text-cafe-500">
              <p className="text-4xl">🗂️</p>
              <p className="mt-2">No hay pedidos con estos filtros.</p>
              <p>Prueba con <b>Todo</b> o carga <b>datos de ejemplo</b>.</p>
            </div>
          )}
        </div>
        {seleccionado && <Detalle p={seleccionado} onCerrar={() => setSel(null)} />}
      </div>
    </div>
  )
}
