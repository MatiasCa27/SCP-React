import { render, screen, fireEvent } from '@testing-library/react';
import ImageSourceField from '../../../components/molecules/ImageSourceField';

describe('ImageSourceField Component', () => {
  const renderizar = (props = {}) =>
    render(
      <ImageSourceField
        modo="archivo"
        onModoChange={() => {}}
        url=""
        onUrlChange={() => {}}
        onFileChange={() => {}}
        {...props}
      />
    );

  it('muestra el campo de archivo en modo archivo', () => {
    const { container } = renderizar();

    expect(container.querySelector('input[type="file"]')).toBeTruthy();
    expect(container.querySelector('input[name="image"]')).toBeNull();
    expect(screen.getByLabelText('Subir archivo').checked).toBeTrue();
  });

  it('muestra el campo de enlace en modo url', () => {
    const { container } = renderizar({ modo: 'url', url: 'https://ejemplo.com/a.jpg' });

    const campoUrl = container.querySelector('input[name="image"]');

    expect(container.querySelector('input[type="file"]')).toBeNull();
    expect(campoUrl.value).toBe('https://ejemplo.com/a.jpg');
    expect(screen.getByLabelText('Usar enlace (URL)').checked).toBeTrue();
  });

  it('avisa cuando se cambia de modo', () => {
    const onModoChange = jasmine.createSpy('onModoChange');

    renderizar({ onModoChange });

    fireEvent.click(screen.getByLabelText('Usar enlace (URL)'));

    expect(onModoChange).toHaveBeenCalledOnceWith('url');
  });

  it('avisa cuando se escribe un enlace', () => {
    const onUrlChange = jasmine.createSpy('onUrlChange');

    const { container } = renderizar({ modo: 'url', onUrlChange });

    fireEvent.change(container.querySelector('input[name="image"]'), {
      target: { value: 'https://ejemplo.com/b.png' }
    });

    expect(onUrlChange).toHaveBeenCalledTimes(1);
  });
});