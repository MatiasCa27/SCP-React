  import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, roles }) {
  const usuario = sessionStorage.getItem('usuario');
  const rol = sessionStorage.getItem('rol');
  const token = sessionStorage.getItem('token');

  if (!usuario || !token || !['usuario', 'admin'].includes(rol)) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(rol)) {
    return <Navigate to="/products" replace />;
  }

  return children;
}

export default ProtectedRoute;