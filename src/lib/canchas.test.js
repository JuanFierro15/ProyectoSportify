import { estiloAcento, estiloCampo } from './canchas';
import { DEPORTES } from '../data/deportes';

describe('estiloAcento', () => {
  test('incluye token --accent-text con color-mix y #0f172a para contraste accesible', () => {
    const estilo = estiloAcento('#5bd67d');
    expect(estilo['--accent-text']).toContain('color-mix');
    expect(estilo['--accent-text']).toContain('#0f172a');
  });

  test('genera tokens válidos con el color por defecto', () => {
    const estilo = estiloAcento();
    expect(estilo['--accent']).toBe('#1779ba');
    expect(estilo['--accent-text']).toContain('#1779ba');
  });
});

describe('estiloCampo', () => {
  const luminancia = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const s = parseInt(hex.slice(i, i + 2), 16) / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  test.each(DEPORTES.map((d) => [d.slug, d.colorCampo]))(
    'da el color de %s y un texto con contraste de al menos 4,5:1',
    (_slug, color) => {
      const estilo = estiloCampo(color);
      const [claro, oscuro] = [luminancia(color), luminancia(estilo['--campo-contraste'])].sort(
        (a, b) => b - a
      );

      expect(estilo['--campo']).toBe(color);
      expect((claro + 0.05) / (oscuro + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  );

  test('sin color usa el mismo respaldo que estiloAcento', () => {
    expect(estiloCampo()).toEqual({
      '--campo': estiloAcento()['--accent'],
      '--campo-contraste': estiloAcento()['--accent-contrast'],
    });
  });
});
