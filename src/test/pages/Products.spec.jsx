import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Products from '../../pages/Products';

describe('Products Page', () => {
  const scp = {
    id: 21,
    nombre: 'SCP-Prueba',
    descripcion: 'Descripción de prueba',
    categoria: 'Safe',
    precio: 10000,
    stock: 5
  };

  const respuesta = (body, status = 200) => Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
    text: () => Promise.resolve('')
  });

  let fetchSpy;

  beforeEach(() => {
    sessionStorage.clear();
    spyOn(window, 'alert');
    fetchSpy = spyOn(window, 'fetch').and.returnValue(respuesta([]));
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  const mostrarProductos = () => {
    render(
      <MemoryRouter>
        <Products />
      </MemoryRouter>
    );
  };

  it('carga el catálogo desde la API y permite crear un SCP', async () => {
    sessionStorage.setItem('usuario', 'admin');
    sessionStorage.setItem('rol', 'admin');

    fetchSpy.and.callFake((url, options = {}) => {
      if (String(url).includes('/api/v2/sitios-contencion')) {
        return respuesta([]);
      }

      if (options.method === 'POST') {
        return respuesta(scp, 201);
      }

      return respuesta([]);
    });

    mostrarProductos();

    await screen.findByText('No hay SCP para mostrar.');

    fireEvent.click(screen.getByRole('button', {
      name: '+ Agregar SCP'
    }));

    const formulario = (await screen.findByRole('dialog'))
      .querySelector('form');

    const campos = {
      name: 'SCP-Prueba',
      description: 'Descripción de prueba',
      category: 'Safe',
      price: '10000',
      stock: '5'
    };

    Object.entries(campos).forEach(([nombre, valor]) => {
      fireEvent.change(formulario.querySelector(`[name="${nombre}"]`), {
        target: { value: valor }
      });
    });

    fireEvent.submit(formulario);

    expect(await screen.findByText('SCP-Prueba')).toBeTruthy();

    const llamada = fetchSpy.calls.mostRecent();
    const [url, options] = llamada.args;

    expect(url).toContain('/api/v2/scps');
    expect(options.method).toBe('POST');

    expect(JSON.parse(options.body)).toEqual({
      nombre: 'SCP-Prueba',
      descripcion: 'Descripción de prueba',
      categoria: 'Safe',
      precio: 10000,
      stock: 5,
      imagen: null
    });
  });

  it('actualiza el SCP usando PUT', async () => {
    sessionStorage.setItem('usuario', 'admin');
    sessionStorage.setItem('rol', 'admin');

    const actualizado = {
      ...scp,
      nombre: 'SCP-Prueba editado'
    };

    fetchSpy.and.callFake((url, options = {}) => {
      const direccion = String(url);

      if (direccion.includes('/api/v2/sitios-contencion')) {
        return respuesta([]);
      }

      if (options.method === 'PUT') {
        return respuesta(actualizado);
      }

      return respuesta([scp]);
    });

    mostrarProductos();

    fireEvent.click(await screen.findByRole('button', {
      name: 'Editar SCP'
    }));

    const formulario = (await screen.findByRole('dialog'))
      .querySelector('form');

    fireEvent.change(formulario.querySelector('[name="name"]'), {
      target: { value: actualizado.nombre }
    });

    fireEvent.submit(formulario);

    expect(await screen.findByText(actualizado.nombre)).toBeTruthy();

    const llamada = fetchSpy.calls.mostRecent();
    expect(llamada.args[1].method).toBe('PUT');
    expect(llamada.args[0]).toContain('/api/v2/scps/21');
  });

  it('actualiza el stock del servidor al comprar un SCP', async () => {
    sessionStorage.setItem('usuario', 'usuario1');
    sessionStorage.setItem('rol', 'usuario');

    fetchSpy.and.callFake((url, options = {}) => {
      if (options.method === 'POST') {
        return respuesta({ ...scp, stock: 4 });
      }

      return respuesta([scp]);
    });

    mostrarProductos();

    fireEvent.click(await screen.findByRole('button', {
      name: 'Comprar'
    }));

    expect(await screen.findByText('Stock disponible: 4')).toBeTruthy();

    const llamada = fetchSpy.calls.mostRecent();

    expect(llamada.args[1].method).toBe('POST');
    expect(llamada.args[0]).toContain(
      '/api/v2/scps/21/comprar?cantidad=1'
    );

    expect(window.alert).toHaveBeenCalledWith(
      'Producto comprado exitosamente'
    );
  });
});