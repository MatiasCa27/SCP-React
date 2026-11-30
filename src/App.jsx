import { Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import AboutUs from './pages/AboutUs';
import NotFound from './pages/NotFound';
import Navbar from './components/organisms/Navbar';
import Footer from './components/organisms/Footer';
import ProtectedRoute from './components/routes/ProtectedRoute';
import Cart from './pages/Cart';

function App() {
  const location = useLocation();
  const usuarioAutenticado =
    !!sessionStorage.getItem('usuario') &&
    ['usuario', 'admin'].includes(sessionStorage.getItem('rol'));

  const mostrarNavbar =
    usuarioAutenticado &&
    (location.pathname.startsWith('/products') ||
      location.pathname === '/about-us' ||
      location.pathname === '/cart');

  return (
    <div className="scp-app-layout">
      {mostrarNavbar && <Navbar />}
      <main className="scp-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/about-us"
            element={
              <ProtectedRoute>
                <AboutUs />
              </ProtectedRoute>
            }
          />

          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <Products />
              </ProtectedRoute>
            }
          />

          <Route
            path="/products/:id"
            element={
              <ProtectedRoute>
                <ProductDetail />
              </ProtectedRoute>
            }
          />

          <Route
            path="/cart"
            element={
              <ProtectedRoute roles={['usuario']}>
                <Cart />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;