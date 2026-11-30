import { useEffect, useState } from 'react';
import { Alert, Container, Form, Modal, Row } from 'react-bootstrap';
import ProductCard from '../components/organisms/ProductCard';
import Button from '../components/atoms/Button';
import ProductForm from '../components/organisms/ProductForm';
import {
  actualizarProducto,
  actualizarStock,
  comprarProducto,
  crearProducto,
  eliminarProducto as eliminarProductoApi,
  obtenerProductos,
  obtenerSitios,
  subirImagen
} from '../utils/productUtils';
import { agregarAlCarrito } from '../utils/shopUtils';
import '../styles/organisms/ProductModal.css';

const PRODUCTO_VACIO = {
  name: '',
  description: '',
  category: '',
  price: '',
  stock: '',
  image: '',
  imageFile: null,
  siteId: ''
};

function mensajeDeError(error) {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

function claveCategoria(categoria) {
  return (categoria || '').trim().toLowerCase();
}

function Products() {
  const [listaProductos, setListaProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [sitios, setSitios] = useState([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [productoEditando, setProductoEditando] = useState(null);
  const [nuevoProducto, setNuevoProducto] = useState({ ...PRODUCTO_VACIO });

  const rol = sessionStorage.getItem('rol');

  const categorias = Array.from(
    new Map(
      listaProductos
        .filter((product) => claveCategoria(product.category))
        .map((product) => [claveCategoria(product.category), product.category.trim()])
    ).entries()
  ).sort((a, b) => a[1].localeCompare(b[1]));

  const filtroActivo = categorias.some(([clave]) => clave === categoriaFiltro)
    ? categoriaFiltro
    : '';

  const productosFiltrados = filtroActivo
    ? listaProductos.filter((product) => claveCategoria(product.category) === filtroActivo)
    : listaProductos;

  useEffect(() => {
    let activo = true;

    obtenerProductos()
      .then((productos) => {
        if (activo) setListaProductos(productos);
      })
      .catch((fetchError) => {
        if (activo) setError(`No se pudieron cargar los SCP: ${mensajeDeError(fetchError)}`);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const recargarSitios = () => {
    obtenerSitios()
      .then((datos) => setSitios(Array.isArray(datos) ? datos : []))
      .catch(() => setSitios([]));
  };

  const cerrarFormulario = () => {
    setMostrarFormulario(false);
    setProductoEditando(null);
    setNuevoProducto({ ...PRODUCTO_VACIO });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rol !== 'admin' || guardando) return;

    const precio = Number(nuevoProducto.price);
    const stock = Number(nuevoProducto.stock);

    if (
      nuevoProducto.price === '' ||
      nuevoProducto.stock === '' ||
      !Number.isInteger(precio) ||
      !Number.isInteger(stock) ||
      precio < 0 ||
      stock < 0
    ) {
      setError('El precio y el stock deben ser números enteros no negativos.');
      return;
    }

    setGuardando(true);
    setError('');

    try {
      let imagenUrl = nuevoProducto.image || '';

      if (nuevoProducto.imageFile) {
        imagenUrl = await subirImagen(nuevoProducto.imageFile);
      }

      const productoParaGuardar = {
        ...nuevoProducto,
        image: imagenUrl
      };

      if (productoEditando !== null) {
        const productoActualizado = await actualizarProducto(
          productoEditando,
          productoParaGuardar
        );

        setListaProductos((productos) =>
          productos.map((product) =>
            product.id === productoEditando ? productoActualizado : product
          )
        );

        alert('SCP actualizado correctamente');
      } else {
        const productoCreado = await crearProducto(productoParaGuardar);

        setListaProductos((productos) => [...productos, productoCreado]);

        alert('SCP agregado correctamente');
      }

      cerrarFormulario();
    } catch (requestError) {
      setError(`No se pudo guardar el SCP: ${mensajeDeError(requestError)}`);
    } finally {
      setGuardando(false);
    }
  };

  const cambiarStock = async (id, cantidad) => {
    if (rol !== 'admin') return;

    setError('');

    try {
      const productoActualizado = await actualizarStock(id, cantidad);

      setListaProductos((productos) =>
        productos.map((product) => product.id === id ? productoActualizado : product)
      );
    } catch (requestError) {
      setError(`No se pudo actualizar el stock: ${mensajeDeError(requestError)}`);
    }
  };

  const handleComprarProducto = async (id) => {
    if (rol !== 'usuario' || !sessionStorage.getItem('usuario')) return;

    const producto = listaProductos.find((item) => item.id === id);
    if (!producto || producto.stock <= 0) return;

    setError('');

    try {
      const productoActualizado = await comprarProducto(id);

      setListaProductos((productos) =>
        productos.map((item) =>
          item.id === id ? productoActualizado : item
        )
      );

      alert('Producto comprado exitosamente');
    } catch (requestError) {
      setError(`No se pudo completar la compra: ${mensajeDeError(requestError)}`);
    }
  };

  const handleAgregarAlCarrito = (producto) => {
    if (rol !== 'usuario') return;

    const resultado = agregarAlCarrito(producto);

    if (resultado.agregado) {
      setError('');
      setAviso(`${producto.name} se añadió al carrito.`);
    } else {
      setAviso('');
      setError(`No hay más unidades de ${producto.name} disponibles para añadir.`);
    }
  };

  const eliminarProducto = async (id) => {
    if (rol !== 'admin') return;
    if (!window.confirm('¿Estás seguro de eliminar este SCP?')) return;

    setError('');

    try {
      await eliminarProductoApi(id);

      setListaProductos((productos) => productos.filter((product) => product.id !== id));

      if (productoEditando === id) cerrarFormulario();
    } catch (requestError) {
      setError(`No se pudo eliminar el SCP: ${mensajeDeError(requestError)}`);
    }
  };

  const editarProducto = (product) => {
    if (rol !== 'admin') return;

    recargarSitios();

    setNuevoProducto({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      stock: product.stock,
      image: product.image,
      imageFile: null,
      siteId: product.siteId ?? ''
    });

    setProductoEditando(product.id);
    setMostrarFormulario(true);
  };

  const agregarProducto = () => {
    if (rol !== 'admin') return;

    recargarSitios();

    setNuevoProducto({ ...PRODUCTO_VACIO });
    setProductoEditando(null);
    setMostrarFormulario(true);
  };

  return (
    <Container className="my-5 scp-page">
      <h1>Productos</h1>

      {error && <Alert variant="danger" role="alert">{error}</Alert>}

      {aviso && (
        <Alert variant="success" role="status" dismissible onClose={() => setAviso('')}>
          {aviso}
        </Alert>
      )}

      {rol === 'admin' && (
        <Button onClick={agregarProducto}>+ Agregar SCP</Button>
      )}

      {!cargando && categorias.length > 0 && (
        <Form.Group className="my-3" style={{ maxWidth: '20rem' }}>
          <Form.Label htmlFor="filtro-categoria">Categoría</Form.Label>
          <Form.Select
            id="filtro-categoria"
            aria-label="Filtrar por categoría"
            value={filtroActivo}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categorias.map(([clave, etiqueta]) => (
              <option key={clave} value={clave}>
                {etiqueta}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
      )}

      {cargando ? (
        <p role="status">Cargando SCP...</p>
      ) : (
        <Row>
          {productosFiltrados.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              cambiarStock={cambiarStock}
              eliminarProducto={eliminarProducto}
              editarProducto={editarProducto}
              comprarProducto={handleComprarProducto}
              agregarAlCarrito={handleAgregarAlCarrito}
            />
          ))}

          {listaProductos.length === 0 && !error && <p>No hay SCP para mostrar.</p>}
        </Row>
      )}

      <Modal
        show={mostrarFormulario && rol === 'admin'}
        onHide={cerrarFormulario}
        centered
        scrollable
        className="scp-product-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {productoEditando !== null ? 'Editar SCP' : 'Agregar SCP'}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <ProductForm
            product={nuevoProducto}
            setProduct={setNuevoProducto}
            handleSubmit={handleSubmit}
            submitting={guardando}
            sitios={sitios}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
}

export default Products;