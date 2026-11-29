import { Navbar, Nav, Container } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../atoms/Button';
import '../../styles/organisms/Navbar.css';

function NavBar() {
  const navigate = useNavigate();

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