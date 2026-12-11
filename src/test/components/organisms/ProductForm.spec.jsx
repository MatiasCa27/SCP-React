import { render, screen, fireEvent } from '@testing-library/react';
import ProductForm from '../../../components/organisms/ProductForm';

describe('ProductForm Component', () => {
  const producto = {
    name: 'SCP-262',
    description: 'Un abrigo anómalo',
    category: 'Safe',
    price: 15000,
    stock: 5
  };

  it('muestra todos los campos del formulario', () => {
    const { container } = render(
      <ProductForm
        product={producto}
        setProduct={() => {}}
        handleSubmit={() => {}}
      />
    );

    expect(screen.getByText('Nombre del SCP')).toBeTruthy();
    expect(screen.getByText('Descripción corta')).toBeTruthy();
    expect(screen.getByText('Categoría')).toBeTruthy();
    expect(screen.getByText('Precio')).toBeTruthy();
    expect(screen.getByText('Stock inicial')).toBeTruthy();

    expect(screen.getByText('Sitio de contención')).toBeTruthy();
    expect(screen.getByText('Imagen del SCP')).toBeTruthy();
    expect(container.querySelector('input[type="file"]')).toBeTruthy();
    expect(container.querySelector('input[name="image"]')).toBeNull();
    expect(container.querySelector('textarea')).toBeNull();
  });

  it('actualiza los datos cuando se modifica un campo', () => {
    const setProduct = jasmine.createSpy('setProduct');

    const { container } = render(
      <ProductForm
        product={producto}
        setProduct={setProduct}
        handleSubmit={() => {}}
      />
    );

    const campoNombre = container.querySelector('input[name="name"]');

    fireEvent.change(campoNombre, {
      target: { value: 'SCP-268' }
    });

    expect(setProduct).toHaveBeenCalledWith({
      ...producto,
      name: 'SCP-268'
    });
  });

  it('aplica las restricciones y permite enviar el formulario', () => {
    const handleSubmit = jasmine.createSpy('handleSubmit');

    const { container } = render(
      <ProductForm
        product={producto}
        setProduct={() => {}}
        handleSubmit={handleSubmit}
      />
    );

    const precio = container.querySelector('input[name="price"]');
    const stock = container.querySelector('input[name="stock"]');
    const formulario = container.querySelector('form');

    expect(precio.type).toBe('number');
    expect(precio.min).toBe('0');
    expect(stock.type).toBe('number');
    expect(stock.min).toBe('0');

    fireEvent.submit(formulario);

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Guardar SCP' })).toBeTruthy();
  });

  it('permite indicar la imagen con un enlace', () => {
    const setProduct = jasmine.createSpy('setProduct');

    const { container } = render(
      <ProductForm
        product={{ ...producto, image: '' }}
        setProduct={setProduct}
        handleSubmit={() => {}}
      />
    );

    fireEvent.click(screen.getByLabelText('Usar enlace (URL)'));

    expect(setProduct).toHaveBeenCalledWith({ ...producto, image: '', imageFile: null });
    expect(container.querySelector('input[type="file"]')).toBeNull();

    fireEvent.change(container.querySelector('input[name="image"]'), {
      target: { value: 'https://ejemplo.com/scp.jpg' }
    });

    expect(setProduct).toHaveBeenCalledWith({
      ...producto,
      image: 'https://ejemplo.com/scp.jpg'
    });
  });

  it('lista los sitios de contención con su capacidad restante', () => {
    const sitios = [
      { id: 1, nombre: 'Sitio-19', ubicacion: 'Principal', capacidad: 500, capacidadRestante: 120 },
      { id: 2, nombre: 'Sitio-64', ubicacion: 'Bóveda', capacidad: 50, capacidadRestante: 0 }
    ];

    render(
      <ProductForm
        product={{ ...producto, siteId: '' }}
        setProduct={() => {}}
        handleSubmit={() => {}}
        sitios={sitios}
      />
    );

    expect(screen.getByText('Sitio-19 - Capacidad restante: 120 de 500')).toBeTruthy();
    expect(screen.getByText('Sitio-64 - Capacidad restante: 0 de 50').disabled).toBeTrue();
  });
});