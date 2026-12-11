const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function mapearScp(scp) {
  const numeroScp = scp.nombre.match(/scp[- ]?(\d+)/i)?.[1];

  return {
    id: scp.id,
    name: scp.nombre,
    description: scp.descripcion,
    category: scp.categoria,
    price: scp.precio,
    stock: scp.stock,
    siteId: scp.sitioId ?? null,
    image: scp.imagen || (numeroScp ? `/images/scp-${numeroScp}.webp` : '/images/logo.webp')
  };
}

async function request(path, options = {}) {
  const token = sessionStorage.getItem('token');

  const response = await fetch(`${API_URL}/api/v2/scps${path}`, {
    ...options,
    headers: {
      ...options.headers,
      ...(token && { Authorization: `Bearer ${token}` })
    }
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new ApiError(
      detail || `La API respondió con HTTP ${response.status}`,
      response.status
    );
  }

  if (response.status === 204) return null;

  return response.json();
}

async function requestSitios(path = '', options = {}) {
  const token = sessionStorage.getItem('token');

  const response = await fetch(`${API_URL}/api/v2/sitios-contencion${path}`, {
    ...options,
    headers: {
      ...options.headers,
      ...(token && { Authorization: `Bearer ${token}` })
    }
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new ApiError(
      detail || `La API respondió con HTTP ${response.status}`,
      response.status
    );
  }

  if (response.status === 204) return null;

  return response.json();
}

export function esUrlImagenValida(valor) {
  const texto = (valor || '').trim();

  if (!texto) return true;
  if (texto.length > 1000) return false;
  if (texto.startsWith('/') && !texto.startsWith('//')) return true;

  try {
    const url = new URL(texto);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function payloadDeProducto(product) {
  const sitioId = product.siteId;

  return {
    nombre: product.name.trim(),
    descripcion: product.description.trim(),
    categoria: product.category.trim(),
    precio: Number(product.price),
    stock: Number(product.stock),
    imagen: (product.image || '').trim() || null,
    ...(sitioId !== '' && sitioId !== null && sitioId !== undefined
      ? { sitio: { id: Number(sitioId) } }
      : {})
  };
}

export async function subirImagen(archivo) {
  if (!archivo) {
    throw new Error('No se seleccionó ninguna imagen');
  }

  const apiKey = import.meta.env.VITE_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error('Falta VITE_IMGBB_API_KEY');
  }

  const formData = new FormData();
  formData.append('image', archivo);

  const respuesta = await fetch(
    `https://api.imgbb.com/1/upload?key=${apiKey}`,
    {
      method: 'POST',
      body: formData
    }
  );

  const datos = await respuesta.json();

  if (!respuesta.ok || !datos?.data?.url) {
    const msg =
      datos?.error?.message ||
      datos?.status_txt ||
      'No se pudo subir la imagen a ImgBB';
    throw new Error(msg);
  }
  return datos.data.url;
}

export async function obtenerProductos() {
  const scps = await request('');
  return scps.map(mapearScp);
}

export async function obtenerProducto(id) {
  const scp = await request(`/${encodeURIComponent(id)}`);
  return mapearScp(scp);
}

export async function crearProducto(product) {
  const scp = await request('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payloadDeProducto(product))
  });
  return mapearScp(scp);
}

export async function actualizarProducto(id, product) {
  const scp = await request(`/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payloadDeProducto(product))
  });
  return mapearScp(scp);
}

export async function actualizarStock(id, cantidad) {
  const scp = await request(`/${encodeURIComponent(id)}/stock`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cantidad })
  });
  return mapearScp(scp);
}

export async function comprarProducto(id, cantidad = 1) {
  const scp = await request(
    `/${encodeURIComponent(id)}/comprar?cantidad=${encodeURIComponent(cantidad)}`,
    { method: 'POST' }
  );
  return mapearScp(scp);
}

export async function eliminarProducto(id) {
  await request(`/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function obtenerSitios() {
  return requestSitios();
}