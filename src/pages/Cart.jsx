import { Alert, Container, Table } from 'react-bootstrap';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/atoms/Button';
import { comprarProducto } from '../utils/productUtils';
import { obtenerCarrito, guardarCarrito, carritoEstaVacio } from '../utils/shopUtils';

function Cart() {
  const [items, setItems] = useState(obtenerCarrito);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [procesando, setProcesando] = useState(false);

  const actualizarItems = (actualizados) => {
    guardarCarrito(actualizados);
    setItems(actualizados);
  };

  const actualizarCantidad = (id, delta) => {
    const actualizados = items
      .map((item) => {
        if (item.id !== id) return item;
        const maximo = item.stock ?? Infinity;
        const cantidad = Math.min(maximo, Math.max(0, (item.cantidad ?? 1) + delta));
        return { ...item, cantidad };
      })
      .filter((item) => item.cantidad > 0);
    actualizarItems(actualizados);
  };

  const eliminarItem = (id) => {
    actualizarItems(items.filter((item) => item.id !== id));
  };

  const total = items.reduce(
    (acc, item) => acc + Number(item.price || 0) * (item.cantidad || 1),
    0
  );

  const finalizarCompra = async () => {
    if (carritoEstaVacio(items) || procesando) return;

    setProcesando(true);
    setError('');
    setMensaje('');

    let pendientes = items;

    try {
      for (const item of items) {
        await comprarProducto(item.id, item.cantidad || 1);
        pendientes = pendientes.filter((pendiente) => pendiente.id !== item.id);
      }
      setMensaje('Compra realizada exitosamente');
    } catch (requestError) {
      setError(`No se pudo completar la compra: ${requestError.message}`);
    } finally {
      actualizarItems(pendientes);
      setProcesando(false);
    }
  };

  return (
    <Container className="my-5 scp-page">
      <h1>Carrito de compras</h1>

      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      {mensaje && <Alert variant="success" role="status">{mensaje}</Alert>}

      {carritoEstaVacio(items) ? (
        <p className="scp-empty-message">
          Tu carrito de compras está vacío. <Link to="/products">Ver productos</Link>
        </p>
      ) : (
        <>
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>SCP</th>
                <th>Precio</th>
                <th>Cantidad</th>
                <th>Subtotal</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>${item.price}</td>
                  <td>{item.cantidad || 1}</td>
                  <td>${Number(item.price || 0) * (item.cantidad || 1)}</td>
                  <td>
                    <Button
                      type="button"
                      disabled={procesando || (item.cantidad || 1) >= (item.stock ?? Infinity)}
                      onClick={() => actualizarCantidad(item.id, 1)}
                    >
                      +
                    </Button>
                    <Button
                      type="button"
                      disabled={procesando}
                      onClick={() => actualizarCantidad(item.id, -1)}
                    >
                      -
                    </Button>
                    <Button
                      type="button"
                      disabled={procesando}
                      onClick={() => eliminarItem(item.id)}
                    >
                      Quitar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <p>Total: ${total}</p>
          <Button type="button" disabled={procesando} onClick={finalizarCompra}>
            {procesando ? 'Procesando...' : 'Finalizar compra'}
          </Button>
        </>
      )}
    </Container>
  );
}

export default Cart;