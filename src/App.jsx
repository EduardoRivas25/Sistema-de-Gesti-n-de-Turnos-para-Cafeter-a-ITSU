import { useState } from 'react'
import VistaAlumno from './components/VistaAlumno'
import VistaPersonal from './components/VistaPersonal'
import PantallaTurnos from './components/PantallaTurnos'
import Historial from './components/Historial'
import { ESTADOS } from './data'
import { usePedidos } from './store'
import { useTema } from './util'

const VISTAS = [
  { id: 'alumno', nombre: 'Pedir café', corto: 'Pedir', icono: '🛍️' },
  { id: 'personal', nombre: 'Barra', corto: 'Barra', icono: '👩‍🍳' },
  { id: 'pantalla', nombre: 'Pantalla', corto: 'Pantalla', icono: '📺' },
  { id: 'historial', nombre: 'Historial', corto: 'Historial', icono: '🗂️' },
]

function BotonTema({ oscuro, onCambiar }) {
  return (
    <button
      onClick={onCambiar}
      aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={oscuro ? 'Modo claro' : 'Modo oscuro'}
      className="relative grid h-10 w-[4.5rem] shrink-0 items-center rounded-full bg-cafe-100 p-1 ring-1 ring-cafe-200/70 transition"
    >
      <span className={`grid h-8 w-8 place-items-center rounded-full bg-white text-base shadow transition-transform duration-300 ${oscuro ? 'translate-x-8' : ''}`}>
        {oscuro ? '🌙' : '☀️'}
      </span>
    </button>
  )
}

export default function App() {
  const [vista, setVista] = useState('alumno')
  const [oscuro, cambiarTema] = useTema()
  const pedidos = usePedidos()
  const activos = pedidos.filter((p) => [ESTADOS.EN_COLA, ESTADOS.PREPARANDO].includes(p.estado)).length

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-cafe-200/60 bg-cafe-50/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="fijo grid h-10 w-10 place-items-center rounded-xl bg-cafe-900 text-xl shadow-lg shadow-cafe-900/20">☕</div>
            <div className="leading-tight">
              <p className="font-extrabold tracking-tight text-cafe-900">Cafetería ITSU</p>
              <p className="text-xs text-cafe-600">Sistema de turnos</p>
            </div>
          </div>

          {/* Navegación de escritorio */}
          <nav className="hidden rounded-full bg-cafe-100 p-1 ring-1 ring-cafe-200/70 md:flex">
            {VISTAS.map((v) => (
              <button
                key={v.id}
                onClick={() => setVista(v.id)}
                className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  vista === v.id ? 'bg-cafe-900 text-white shadow' : 'text-cafe-700 hover:text-cafe-950'
                }`}
              >
                <span>{v.icono}</span>
                {v.nombre}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-cafe-700 ring-1 ring-cafe-200 lg:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              {activos} en preparación
            </div>
            <BotonTema oscuro={oscuro} onCambiar={cambiarTema} />
          </div>
        </div>
      </header>

      <main key={vista} className="animar-entrada mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 sm:pt-8 md:pb-10">
        {vista === 'alumno' && <VistaAlumno />}
        {vista === 'personal' && <VistaPersonal />}
        {vista === 'pantalla' && <PantallaTurnos />}
        {vista === 'historial' && <Historial />}
      </main>

      <footer className="hidden border-t border-cafe-200/60 py-5 text-center text-xs text-cafe-500 md:block">
        Prototipo académico · Proyecto Final de Modelos Arquitectónicos · ITSU · El pago es simulado
      </footer>

      {/* Barra inferior en celular */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-cafe-200/70 bg-cafe-50/90 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur-md md:hidden">
        {VISTAS.map((v) => (
          <button
            key={v.id}
            onClick={() => setVista(v.id)}
            className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold transition ${
              vista === v.id ? 'text-cafe-950' : 'text-cafe-500'
            }`}
          >
            <span className={`grid h-8 w-12 place-items-center rounded-full text-lg transition ${vista === v.id ? 'bg-cafe-200' : ''}`}>{v.icono}</span>
            {v.corto}
          </button>
        ))}
      </nav>
    </div>
  )
}
