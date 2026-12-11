import { useState } from 'react';
import { Container } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/organisms/AuthForm';

function Register() {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nombre.trim() || !correo.trim() || !password.trim()) {
      alert('Completa todos los campos');
      return;
    }

    try {
      const respuesta = await fetch(`${import.meta.env.VITE_API_URL}/api/v2/usuarios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: correo.trim(),
          clave: password
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert(datos.mensaje || 'No se pudo registrar el usuario');
        return;
      }

      alert('Usuario registrado correctamente');
      navigate('/login');
    } catch (error) {
      alert('No se pudo conectar con el servidor');
    }
  };

  return (
    <Container className="my-5 scp-page">
      <h1>Registrarse</h1>
      <AuthForm
        nombre={nombre}
        correo={correo}
        password={password}
        setNombre={setNombre}
        setCorreo={setCorreo}
        setPassword={setPassword}
        handleSubmit={handleSubmit}
        volver={() => navigate('/')}
        registro
      />
    </Container>
  );
}

export default Register;