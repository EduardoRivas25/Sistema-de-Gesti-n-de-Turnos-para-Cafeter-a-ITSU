import { useState } from 'react'
import { CATEGORIAS, MENU } from '../data'

export default function Menu({ carrito, onAgregar }) {
  const [categoria, setCategoria] = useState('Todos')
  const [busqueda, setBusqueda] = useState('')
  const q = busqueda.trim().toLowerCase()
  const lista = MENU.filter((p) => categoria === 'Todos' || p.categoria === categoria).filter(
    (p) => !q || p.nombre.toLowerCase().includes(q) || p.descripcion.toLowerCase().includes(q),
  )
  const cantidad = (id) => carrito.find((i) => i.id === id)?.cantidad ?? 0

  return (
    <section className="min-w-0">
      <div className="fijo relative mb-6 flex items-center overflow-hidden rounded-3xl bg-gradient-to-br from-cafe-800 via-cafe-900 to-cafe-950 text-white shadow-xl shadow-cafe-900/20">
        <div className="relative z-10 p-6 sm:max-w-[58%] sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-crema sm:text-sm">Sin filas · Sin esperas</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">Pide tu café entre clases</h1>
          <p className="mt-2 text-sm text-cafe-200 sm:text-base">Paga desde tu celular, recibe un turno y recoge cuando la pantalla diga tu número.</p>
        </div>
        <img src="/img/hero.svg" alt="Máquina de espresso de la cafetería" className="pointer-events-none absolute -bottom-2 right-0 hidden h-[115%] sm:block" />
        <img src="/img/hero.svg" alt="" className="pointer-events-none absolute -bottom-4 -right-10 h-32 opacity-25 sm:hidden" />
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-cafe-900">
          Menú <span className="text-sm font-medium text-cafe-500">· {lista.length} productos</span>
        </h2>
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="🔍 Buscar bebida o pan…"
          className="w-full rounded-full bg-white px-4 py-2 text-sm ring-1 ring-cafe-200 outline-none placeholder:text-cafe-400 focus:ring-2 focus:ring-cafe-600 sm:w-60"
        />
      </div>

      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {CATEGORIAS.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoria(c.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              categoria === c.id ? 'bg-cafe-900 text-white shadow' : 'bg-white text-cafe-700 ring-1 ring-cafe-200 hover:ring-cafe-400'
            }`}
          >
            <span>{c.icono}</span> {c.id}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {lista.map((p) => {
          const n = cantidad(p.id)
          return (
            <article
              key={p.id}
              className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 transition hover:-translate-y-1 hover:shadow-lg ${
                n ? 'ring-2 ring-cafe-700' : 'ring-cafe-200/70'
              }`}
            >
              <div className="relative grid h-28 place-items-center sm:h-32">
                <div className={`fondo-producto absolute inset-0 bg-gradient-to-br ${p.color}`} />
                <img src={p.imagen} alt={p.nombre} className="relative h-20 w-20 drop-shadow-md transition duration-300 group-hover:-rotate-3 group-hover:scale-110 sm:h-24 sm:w-24" />
              </div>
              {p.nuevo && (
                <span className="fijo absolute left-3 top-3 rounded-full bg-crema px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-cafe-950 shadow">
                  Nuevo
                </span>
              )}
              {n > 0 && (
                <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-cafe-900 text-xs font-bold text-white shadow">
                  {n}
                </span>
              )}
              <div className="flex flex-1 flex-col p-3 sm:p-4">
                <h3 className="text-sm font-bold text-cafe-950 sm:text-base">{p.nombre}</h3>
                <p className="mt-0.5 line-clamp-2 flex-1 text-xs text-cafe-600">{p.descripcion}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <p className="text-lg font-extrabold text-cafe-900">${p.precio}</p>
                    <p className="text-[11px] text-cafe-500">⏱ {p.minutos} min</p>
                  </div>
                  <button
                    onClick={() => onAgregar(p)}
                    aria-label={`Agregar ${p.nombre}`}
                    className="grid h-9 w-9 place-items-center rounded-full bg-cafe-900 text-xl font-bold text-white transition hover:bg-cafe-700 active:scale-90"
                  >
                    +
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      {lista.length === 0 && (
        <p className="rounded-2xl border-2 border-dashed border-cafe-200 py-10 text-center text-sm text-cafe-500">No encontramos "{busqueda}" en el menú.</p>
      )}
    </section>
  )
}
