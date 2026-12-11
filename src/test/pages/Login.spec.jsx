import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from '../../pages/Login';

describe('Login Page', () => {
  let fetchSpy;

  const respuesta = (body, status = 200) => Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body)
  });

  const mostrarLogin = () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/products" element={<div>Catálogo de SCP</div>} />
        </Routes>
      </MemoryRouter>
    );
  };

  const ingresarDatos = (usuario, password) => {
    fireEvent.change(screen.getByPlaceholderText('Ingrese su usuario'), {
      target: { value: usuario }
    });

    fireEvent.change(screen.getByPlaceholderText('Ingrese su contraseña'), {
      target: { value: password }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }));
  };

  beforeEach(() => {
    sessionStorage.clear();
    spyOn(window, 'alert');
    fetchSpy = spyOn(window, 'fetch');
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('permite iniciar sesión como administrador', async () => {
    fetchSpy.and.returnValue(respuesta({
      token: 'token-admin',
      id: 1,
      nombre: 'admin',
      correo: 'admin@scp.com',
      rol: 'admin'
    }));

    mostrarLogin();
    ingresarDatos('admin', 'admin123');

    expect(await screen.findByText('Catálogo de SCP')).toBeTruthy();
    expect(sessionStorage.getItem('usuario')).toBe('admin');
    expect(sessionStorage.getItem('rol')).toBe('admin');
    expect(sessionStorage.getItem('token')).toBe('token-admin');
  });

  it('permite iniciar sesión con un usuario registrado', async () => {
    fetchSpy.and.returnValue(respuesta({
      token: 'token-usuario',
      id: 2,
      nombre: 'usuario1',
      correo: 'usuario1@scp.com',
      rol: 'usuario'
    }));

    mostrarLogin();
    ingresarDatos('usuario1', '123456');

    expect(await screen.findByText('Catálogo de SCP')).toBeTruthy();
    expect(sessionStorage.getItem('usuario')).toBe('usuario1');
    expect(sessionStorage.getItem('rol')).toBe('usuario');
    expect(sessionStorage.getItem('token')).toBe('token-usuario');
  });

  it('rechaza las credenciales incorrectas', async () => {
    fetchSpy.and.returnValue(respuesta({}, 401));

    mostrarLogin();
    ingresarDatos('usuarioIncorrecto', 'claveIncorrecta');

    await screen.findByRole('heading', { name: 'Iniciar sesión' });

    expect(window.alert).toHaveBeenCalledWith(
      'Usuario o contraseña incorrectos'
    );
    expect(sessionStorage.getItem('usuario')).toBeNull();
  });
});