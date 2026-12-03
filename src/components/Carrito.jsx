import { dinero } from '../util'

export default function Carrito({ carrito, onAgregar, onQuitar, onPagar }) {
  const total = carrito.reduce((s, i) => s + i.precio * i.cantidad, 0)
  const piezas = carrito.reduce((s, i) => s + i.cantidad, 0)

  return (
    <aside id="carrito" className="h-fit scroll-mt-24 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-cafe-200/70 lg:sticky lg:top-24">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-cafe-900">Tu pedido</h2>
        <span className="rounded-full bg-cafe-100 px-2.5 py-0.5 text-xs font-semibold text-cafe-700">
          {piezas} {piezas === 1 ? 'producto' : 'productos'}
        </span>
      </div>

      {carrito.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-cafe-200 py-10 text-center">
          <p className="text-4xl">🛒</p>
          <p className="mt-2 text-sm text-cafe-500">Toca <b>+</b> en una bebida para agregarla.</p>
        </div>
      ) : (
        <ul className="divide-y divide-cafe-100">
          {carrito.map((i) => (
            <li key={i.id} className="flex items-center gap-3 py-3">
              <img src={i.imagen} alt="" className="h-11 w-11 rounded-xl bg-cafe-50 p-1" />
              <div className="flex-1">
                <p className="text-sm font-semibold">{i.nombre}</p>
                <p className="text-xs text-cafe-500">{dinero(i.precio * i.cantidad)}</p>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-cafe-50 p-1 ring-1 ring-cafe-200">
                <button onClick={() => onQuitar(i.id)} className="h-6 w-6 rounded-full font-bold text-cafe-700 hover:bg-white">−</button>
                <span className="w-5 text-center text-sm font-semibold">{i.cantidad}</span>
                <button onClick={() => onAgregar(i)} className="h-6 w-6 rounded-full font-bold text-cafe-700 hover:bg-white">+</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 space-y-1 border-t border-dashed border-cafe-200 pt-4 text-sm">
        <div className="flex justify-between text-cafe-600">
          <span>Subtotal</span>
          <span>{dinero(total)}</span>
        </div>
        <div className="flex justify-between text-lg font-extrabold text-cafe-950">
          <span>Total</span>
          <span>{dinero(total)} <span className="text-xs font-medium text-cafe-500">MXN</span></span>
        </div>
      </div>

      <button
        disabled={carrito.length === 0}
        onClick={onPagar}
        className="mt-5 w-full rounded-2xl bg-cafe-900 py-3 font-bold text-white shadow-lg shadow-cafe-900/20 transition hover:bg-cafe-800 disabled:cursor-not-allowed disabled:bg-cafe-300 disabled:shadow-none"
      >
        Continuar al pago →
      </button>
    </aside>
  )
}
