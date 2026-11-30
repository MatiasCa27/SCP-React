const CARRITO_KEY = 'carrito';
const FAVORITOS_KEY = 'favoritos';
export const CARRITO_EVENTO = 'carrito-actualizado';

function claveCarrito() {
  const usuarioId = sessionStorage.getItem('usuarioId');
  return usuarioId ? `${CARRITO_KEY}_${usuarioId}` : CARRITO_KEY;
}

function leerLista(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave));
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

export function obtenerCarrito() {
  return leerLista(claveCarrito());
}

export function guardarCarrito(items) {
  localStorage.setItem(claveCarrito(), JSON.stringify(items));
  window.dispatchEvent(new Event(CARRITO_EVENTO));
}

export function carritoEstaVacio(items) {
  return !Array.isArray(items) || items.length === 0;
}

export function cantidadTotalCarrito(items = obtenerCarrito()) {
  return items.reduce((total, item) => total + (item.cantidad || 1), 0);
}

export function agregarAlCarrito(producto) {
  const items = obtenerCarrito();
  const existente = items.find((item) => item.id === producto.id);
  const stock = producto.stock ?? 0;
  const cantidadActual = existente ? existente.cantidad || 1 : 0;

  if (cantidadActual >= stock) {
    return { agregado: false, motivo: 'stock' };
  }

  const actualizados = existente
    ? items.map((item) =>
        item.id === producto.id
          ? { ...item, stock, cantidad: cantidadActual + 1 }
          : item
      )
    : [
        ...items,
        {
          id: producto.id,
          name: producto.name,
          price: producto.price,
          image: producto.image,
          stock,
          cantidad: 1
        }
      ];

  guardarCarrito(actualizados);
  return { agregado: true };
}

export function obtenerFavoritos() {
  return leerLista(FAVORITOS_KEY);
}

export function guardarFavoritos(items) {
  localStorage.setItem(FAVORITOS_KEY, JSON.stringify(items));
}

export function favoritosEstaVacio(items) {
  return !Array.isArray(items) || items.length === 0;
}