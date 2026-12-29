import { estiloAcento, estiloCampo } from './canchas';
import { DEPORTES } from '../data/deportes';

describe('estiloAcento', () => {
  test('incluye token --accent-text con color-mix y #0f172a para contraste accesible', () => {
    const estilo = estiloAcento('#1f7a45');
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

// Contraste WCAG calculado aquí, sin las funciones del producto.
describe('estiloAcento: contraste de los textos', () => {
  const canales = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const luminancia = (rgb) => {
    const [r, g, b] = rgb.map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contraste = (a, b) => {
    const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
    return (claro + 0.05) / (oscuro + 0.05);
  };
  // Resuelve `color-mix(in srgb, #rrggbb N%, #rrggbb)` como lo hace el navegador
  const mezcla = (valor) => {
    const [, a, parte, b] = valor.match(
      /^color-mix\(in srgb, (#[0-9a-f]{6}) (\d+)%, (#[0-9a-f]{6})\)$/i
    );
    const peso = Number(parte) / 100;
    const otro = canales(b);
    return canales(a).map((c, i) => c * peso + otro[i] * (1 - peso));
  };

  test.each([
    ...DEPORTES.map((d) => [d.slug, d.colorCampo]),
    ['el color de respaldo', undefined],
  ])('con %s todo texto llega a 4,5:1', (_nombre, color) => {
    const estilo = estiloAcento(color);
    const texto = mezcla(estilo['--accent-text']);

    expect(contraste(texto, canales('#ffffff'))).toBeGreaterThanOrEqual(4.5);
    expect(contraste(texto, canales('#eef0f2'))).toBeGreaterThanOrEqual(4.5);
    expect(
      contraste(canales(estilo['--accent-contrast']), canales(estilo['--accent']))
    ).toBeGreaterThanOrEqual(4.5);
  });
});
