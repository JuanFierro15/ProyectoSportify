import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import ConfirmacionReserva from './ConfirmacionReserva';
import VoucherReserva from './VoucherReserva';

function renderConfirmacion(props = {}) {
  return render(
    <ConfirmacionReserva
      codigo="SPF-ABC123"
      textoQr="SPF-ABC123"
      onListo={() => {}}
      {...props}
    />
  );
}

describe('ConfirmacionReserva — foco del título', () => {
  test('con tituloRef entrega el título y lo deja enfocable desde el código', () => {
    const tituloRef = createRef();
    renderConfirmacion({ tituloRef });

    const titulo = screen.getByRole('heading', { name: 'Reserva confirmada' });
    expect(tituloRef.current).toBe(titulo);
    expect(titulo).toHaveAttribute('tabindex', '-1');
  });

  test('sin tituloRef no agrega tabIndex ni toma el foco', () => {
    renderConfirmacion();

    expect(
      screen.getByRole('heading', { name: 'Reserva confirmada' })
    ).not.toHaveAttribute('tabindex');
    expect(document.body).toHaveFocus();
  });
});

describe('tema oscuro de tiquete', () => {
  test('la confirmación lo pone en su raíz, sin depender de quien la muestra', () => {
    const { container } = renderConfirmacion();

    expect(container.firstChild).toHaveClass('confirmacion-reserva', 'tema-tiquete');
  });

  test('el comprobante «Tu reserva» lo pone en su raíz', () => {
    render(<VoucherReserva tipoEtiqueta="Reserva de cancha" />);

    expect(
      screen.getByRole('complementary', { name: 'Resumen de tu reserva' })
    ).toHaveClass('voucher-reserva', 'tema-tiquete');
  });
});
