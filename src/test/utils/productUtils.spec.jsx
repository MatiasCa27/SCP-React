import { esUrlImagenValida } from '../../utils/productUtils';

describe('productUtils', () => {
  describe('esUrlImagenValida', () => {
    it('acepta enlaces http y https', () => {
      expect(esUrlImagenValida('https://ejemplo.com/scp.jpg')).toBeTrue();
      expect(esUrlImagenValida('http://ejemplo.com/scp.png')).toBeTrue();
    });

    it('acepta un valor vacío y rutas locales del proyecto', () => {
      expect(esUrlImagenValida('')).toBeTrue();
      expect(esUrlImagenValida(undefined)).toBeTrue();
      expect(esUrlImagenValida('/images/scp-262.webp')).toBeTrue();
    });

    it('rechaza otros protocolos y textos que no son enlaces', () => {
      expect(esUrlImagenValida('ftp://ejemplo.com/scp.jpg')).toBeFalse();
      expect(esUrlImagenValida('javascript:alert(1)')).toBeFalse();
      expect(esUrlImagenValida('//ejemplo.com/scp.jpg')).toBeFalse();
      expect(esUrlImagenValida('no es un enlace')).toBeFalse();
    });

    it('rechaza enlaces de más de 1000 caracteres', () => {
      expect(esUrlImagenValida(`https://ejemplo.com/${'a'.repeat(1000)}`)).toBeFalse();
    });
  });
});