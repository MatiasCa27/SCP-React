import { Form } from 'react-bootstrap';
import FormField from './FormField';

function ImageSourceField({ modo, onModoChange, url, onUrlChange, onFileChange }) {
  return (
    <div className="mb-3" role="group" aria-labelledby="imagen-origen-etiqueta">
      <Form.Label id="imagen-origen-etiqueta">Imagen del SCP</Form.Label>

      <div className="mb-2">
        <Form.Check
          inline
          type="radio"
          id="imagen-origen-archivo"
          name="imagenOrigen"
          label="Subir archivo"
          checked={modo === 'archivo'}
          onChange={() => onModoChange('archivo')}
        />
        <Form.Check
          inline
          type="radio"
          id="imagen-origen-url"
          name="imagenOrigen"
          label="Usar enlace (URL)"
          checked={modo === 'url'}
          onChange={() => onModoChange('url')}
        />
      </div>

      {modo === 'url' ? (
        <FormField
          label="Enlace de la imagen"
          type="text"
          inputMode="url"
          name="image"
          placeholder="https://ejemplo.com/imagen.jpg"
          maxLength={1000}
          value={url ?? ''}
          onChange={onUrlChange}
        />
      ) : (
        <Form.Control
          type="file"
          accept="image/*"
          aria-label="Archivo de imagen"
          onChange={onFileChange}
        />
      )}
    </div>
  );
}

export default ImageSourceField;