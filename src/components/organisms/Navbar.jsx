import { useEffect, useState } from 'react';
import { Badge, Navbar, Nav, Container } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../atoms/Button';
import { CARRITO_EVENTO, cantidadTotalCarrito } from '../../utils/shopUtils';
import '../../styles/organisms/Navbar.css';

function NavBar() {
  const navigate = useNavigate();
  const rol = sessionStorage.getItem('rol');
  const [cantidadCarrito, setCantidadCarrito] = useState(() => cantidadTotalCarrito());

  useEffect(() => {
    const actualizar = () => setCantidadCarrito(cantidadTotalCarrito());

    window.addEventListener(CARRITO_EVENTO, actualizar);
    window.addEventListener('storage', actualizar);

    return () => {
      window.removeEventListener(CARRITO_EVENTO, actualizar);
      window.removeEventListener('storage', actualizar);
    };
  }, []);

  const cerrarSesion = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
    sessionStorage.removeItem('rol');
    sessionStorage.removeItem('usuarioId');
    navigate('/');
  };

  return (
    <Navbar variant="dark" expand="lg" className="scp-navbar">
      <Container>
        <Navbar.Brand as={Link} to="/products">Insurgencia del Caos</Navbar.Brand>

        {rol === 'usuario' && (
          <Link
            to="/cart"
            className="scp-cart-link ms-auto order-lg-last"
            aria-label="Carrito de compras"
          >
            <span aria-hidden="true">🛒</span>
            <Badge bg="light" text="dark" pill className="scp-cart-badge">
              {cantidadCarrito}
            </Badge>
          </Link>
        )}

        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/products">Productos</Nav.Link>
          </Nav>
          <Button variant="outline-light" onClick={cerrarSesion}>
            Cerrar sesión
          </Button>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavBar;