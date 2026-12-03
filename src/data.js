// Catálogo del menú de la Cafetería ITSU
export const MENU = [
  { id: 'americano', imagen: '/img/americano.svg', nombre: 'Café Americano', precio: 25, emoji: '☕', minutos: 2, categoria: 'Calientes', descripcion: 'Espresso alargado con agua caliente.', color: 'from-amber-100 to-orange-200' },
  { id: 'capuchino', imagen: '/img/capuchino.svg', nombre: 'Capuchino', precio: 35, emoji: '🥛', minutos: 3, categoria: 'Calientes', descripcion: 'Espresso con leche y mucha espuma.', color: 'from-orange-50 to-amber-200' },
  { id: 'latte', imagen: '/img/latte.svg', nombre: 'Latte', precio: 38, emoji: '🍶', minutos: 3, categoria: 'Calientes', descripcion: 'Suave, con leche vaporizada.', color: 'from-yellow-50 to-amber-100' },
  { id: 'moka', imagen: '/img/moka.svg', nombre: 'Moka', precio: 40, emoji: '🍫', minutos: 4, categoria: 'Calientes', descripcion: 'Espresso, chocolate y leche.', color: 'from-amber-200 to-orange-300' },
  { id: 'frappe', imagen: '/img/frappe.svg', nombre: 'Frappé', precio: 45, emoji: '🧋', minutos: 5, categoria: 'Fríos', descripcion: 'Café frío batido con hielo.', color: 'from-sky-100 to-indigo-200' },
  { id: 'te', imagen: '/img/te.svg', nombre: 'Té Chai', precio: 30, emoji: '🍵', minutos: 2, categoria: 'Fríos', descripcion: 'Té especiado, frío o caliente.', color: 'from-lime-100 to-emerald-200' },
  { id: 'espresso', imagen: '/img/espresso.svg', nombre: 'Espresso', precio: 22, emoji: '☕', minutos: 1, categoria: 'Calientes', descripcion: 'Corto, intenso y con crema.', color: 'from-stone-100 to-amber-200', nuevo: true },
  { id: 'chocolate', imagen: '/img/chocolate.svg', nombre: 'Chocolate caliente', precio: 35, emoji: '🍫', minutos: 3, categoria: 'Calientes', descripcion: 'Chocolate de mesa con bombones.', color: 'from-rose-100 to-amber-200', nuevo: true },
  { id: 'matcha', imagen: '/img/matcha.svg', nombre: 'Matcha Latte', precio: 48, emoji: '🍵', minutos: 3, categoria: 'Fríos', descripcion: 'Té verde japonés con leche.', color: 'from-lime-50 to-green-200', nuevo: true },
  { id: 'coldbrew', imagen: '/img/coldbrew.svg', nombre: 'Cold Brew', precio: 42, emoji: '🧊', minutos: 2, categoria: 'Fríos', descripcion: 'Café reposado 12 h en frío, con limón.', color: 'from-cyan-50 to-sky-200', nuevo: true },
  { id: 'croissant', imagen: '/img/croissant.svg', nombre: 'Croissant', precio: 28, emoji: '🥐', minutos: 1, categoria: 'Panadería', descripcion: 'Hojaldre de mantequilla, recién horneado.', color: 'from-amber-50 to-orange-200', nuevo: true },
  { id: 'muffin', imagen: '/img/muffin.svg', nombre: 'Muffin de mora', precio: 30, emoji: '🧁', minutos: 1, categoria: 'Panadería', descripcion: 'Esponjoso, con moras azules.', color: 'from-violet-50 to-pink-200', nuevo: true },
]

export const CATEGORIAS = [
  { id: 'Todos', icono: '✨' },
  { id: 'Calientes', icono: '☕' },
  { id: 'Fríos', icono: '🧊' },
  { id: 'Panadería', icono: '🥐' },
]

export const ESTADOS = {
  PENDIENTE_PAGO: 'Pendiente de pago',
  EN_COLA: 'En cola',
  PREPARANDO: 'Preparando',
  LISTO: 'Listo para recoger',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
}

// Recorrido de un pedido (para la barra de progreso del ticket)
export const FLUJO = [ESTADOS.EN_COLA, ESTADOS.PREPARANDO, ESTADOS.LISTO, ESTADOS.ENTREGADO]

export const ESTILO_ESTADO = {
  [ESTADOS.PENDIENTE_PAGO]: { chip: 'bg-stone-100 text-stone-700 ring-stone-200', punto: 'bg-stone-400', encabezado: 'border-stone-300', icono: '💵' },
  [ESTADOS.EN_COLA]: { chip: 'bg-sky-50 text-sky-700 ring-sky-200', punto: 'bg-sky-500', encabezado: 'border-sky-400', icono: '🕒' },
  [ESTADOS.PREPARANDO]: { chip: 'bg-amber-50 text-amber-700 ring-amber-200', punto: 'bg-amber-500', encabezado: 'border-amber-400', icono: '☕' },
  [ESTADOS.LISTO]: { chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200', punto: 'bg-emerald-500', encabezado: 'border-emerald-400', icono: '✅' },
  [ESTADOS.ENTREGADO]: { chip: 'bg-stone-100 text-stone-500 ring-stone-200', punto: 'bg-stone-300', encabezado: 'border-stone-200', icono: '🎉' },
  [ESTADOS.CANCELADO]: { chip: 'bg-red-50 text-red-700 ring-red-200', punto: 'bg-red-400', encabezado: 'border-red-300', icono: '✖️' },
}

// Billetes y monedas comunes para cobrar en caja
export const DENOMINACIONES = [20, 50, 100, 200, 500]

// Indicaciones rápidas para la bebida
export const INDICACIONES = ['Sin azúcar', 'Leche deslactosada', 'Leche de almendra', 'Extra caliente', 'Para llevar']
