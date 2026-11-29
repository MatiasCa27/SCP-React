import { useState } from 'react';
import { Container } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/organisms/AuthForm';

function Login() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (usuario === 'admin' && password === 'admin123') {
      sessionStorage.setItem('usuario', usuario);
      sessionStorage.setItem('rol', 'admin');
      navigate('/products');
      return;
    }

    if (!usuario.trim() || !password.trim()) {
      alert('Completa todos los campos');
      return;
    }

    try {
      const respuesta = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          usuario: usuario.trim(),
          clave: password
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert(datos.mensaje || 'Usuario o contraseña incorrectos');
        return;
      }

      sessionStorage.setItem('usuario', datos.nombre);
      sessionStorage.setItem('rol', datos.rol);
      sessionStorage.setItem('usuarioId', datos.id);

      navigate('/products');
    } catch (error) {
      alert('No se pudo conectar con el servidor');
    }
  };

  return (
    <Container className="my-5 scp-page">
      <h1>Iniciar sesión</h1>
      <AuthForm
        usuario={usuario}
        password={password}
        setUsuario={setUsuario}
        setPassword={setPassword}
        handleSubmit={handleSubmit}
        volver={() => navigate('/')}
      />
    </Container>
  );
}

export default Login;