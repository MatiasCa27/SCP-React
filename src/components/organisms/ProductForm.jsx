import { useEffect, useState } from 'react';
import { Form, Image } from 'react-bootstrap';
import FormField from '../molecules/FormField';
import ImageSourceField from '../molecules/ImageSourceField';
import Button from '../atoms/Button';
import '../../styles/organisms/ProductForm.css';

function ProductForm({ product, setProduct, handleSubmit, submitting = false, sitios = [] }) {
  const [vistaPrevia, setVistaPrevia] = useState(product.image || '');
  const [modoImagen, setModoImagen] = useState('archivo');

  useEffect(() => {
    setVistaPrevia(product.image || '');
  }, [product.image]);

  const handleChange = (e) => {
    setProduct({
      ...product,
      [e.target.name]: e.target.value
    });
  };

  const cambiarModoImagen = (modo) => {
    setModoImagen(modo);

    if (modo === 'url') {
      setProduct({
        ...product,
        imageFile: null
      });
      setVistaPrevia(product.image || '');
    }
  };

  const handleImagen = (e) => {
    const archivo = e.target.files[0];

    if (!archivo) return;

    if (!archivo.type.startsWith('image/')) {
      alert('Selecciona un archivo de imagen válido');
      e.target.value = '';
      return;
    }

    setProduct({
      ...product,
      imageFile: archivo
    });

    setVistaPrevia(URL.createObjectURL(archivo));
  };

  return (
    <Form onSubmit={handleSubmit} className="scp-product-form">
      <FormField
        label="Nombre del SCP"
        name="name"
        value={product.name}
        onChange={handleChange}
        required
      />

      <FormField
        label="Descripción corta"
        name="description"
        value={product.description}
        onChange={handleChange}
        maxLength={500}
        required
      />

      <FormField
        label="Categoría"
        name="category"
        value={product.category}
        onChange={handleChange}
        required
      />

      <FormField
        label="Precio"
        type="number"
        name="price"
        min="0"
        value={product.price}
        onChange={handleChange}
        required
      />

      <FormField
        label="Stock inicial"
        type="number"
        name="stock"
        min="0"
        value={product.stock}
        onChange={handleChange}
        required
      />

      <Form.Group className="mb-3">
        <Form.Label>Sitio de contención</Form.Label>
        <Form.Select
          name="siteId"
          value={product.siteId ?? ''}
          onChange={handleChange}
        >
          <option value="">Sin sitio asignado</option>
          {sitios.map((sitio) => {
            const seleccionado = String(product.siteId ?? '') === String(sitio.id);

            return (
              <option
                key={sitio.id}
                value={sitio.id}
                disabled={sitio.capacidadRestante <= 0 && !seleccionado}
              >
                {`${sitio.nombre} - Capacidad restante: ${sitio.capacidadRestante} de ${sitio.capacidad}`}
              </option>
            );
          })}
        </Form.Select>
      </Form.Group>

      <ImageSourceField
        modo={modoImagen}
        onModoChange={cambiarModoImagen}
        url={product.image}
        onUrlChange={handleChange}
        onFileChange={handleImagen}
      />

      {vistaPrevia && (
        <div className="mb-3">
          <p>Vista previa:</p>
          <Image
            src={vistaPrevia}
            alt="Vista previa del SCP"
            thumbnail
            style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'contain' }}
          />
        </div>
      )}

      <Button type="submit" disabled={submitting}>
        {submitting ? 'Guardando...' : 'Guardar SCP'}
      </Button>
    </Form>
  );
}

export default ProductForm;