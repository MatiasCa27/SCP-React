import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Register from '../../pages/Register';

describe('Register Page', () => {
  const respuesta = (body, status = 200) => Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body)
  });

  let fetchSpy;

  const mostrarRegister = () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<div>Página Login</div>} />
        </Routes>
      </MemoryRouter>
    );
  };

  const ingresarDatos = (nombre, correo, password) => {
    fireEvent.change(screen.getByPlaceholderText('Ingrese su nombre'), {
      target: { value: nombre }
    });

    fireEvent.change(screen.getByPlaceholderText('Ingrese su correo'), {
      target: { value: correo }
    });

    fireEvent.change(screen.getByPlaceholderText('Ingrese una contraseña'), {
      target: { value: password }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }));
  };

  beforeEach(() => {
    spyOn(window, 'alert');
    fetchSpy = spyOn(window, 'fetch');
  });

  it('registra un usuario y lo dirige a Login', async () => {
    fetchSpy.and.returnValue(respuesta({ mensaje: 'Usuario registrado' }));

    mostrarRegister();
    ingresarDatos('Usuario Nuevo', 'usuario@test.com', '123456');

    expect(await screen.findByText('Página Login')).toBeTruthy();
    expect(window.alert).toHaveBeenCalledWith('Usuario registrado correctamente');

    const [url, options] = fetchSpy.calls.mostRecent().args;

    expect(url).toContain('/api/v2/usuarios');
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({
      nombre: 'Usuario Nuevo',
      correo: 'usuario@test.com',
      clave: '123456'
    });
  });

  it('impide registrar el nombre reservado admin', async () => {
    fetchSpy.and.returnValue(respuesta({
      mensaje: 'El nombre de usuario ya existe'
    }, 409));

    mostrarRegister();
    ingresarDatos('admin', 'admin@test.com', '123456');

    expect(await screen.findByRole('heading', { name: 'Registrarse' })).toBeTruthy();
    expect(window.alert).toHaveBeenCalledWith('El nombre de usuario ya existe');
  });

  it('impide registrar un nombre de usuario duplicado', async () => {
    fetchSpy.and.returnValue(respuesta({
      mensaje: 'El nombre de usuario ya existe'
    }, 409));

    mostrarRegister();
    ingresarDatos('Usuario1', 'usuario1@test.com', '654321');

    expect(await screen.findByRole('heading', { name: 'Registrarse' })).toBeTruthy();
    expect(window.alert).toHaveBeenCalledWith('El nombre de usuario ya existe');
  });
});