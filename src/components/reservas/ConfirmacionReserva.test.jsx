import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import ConfirmacionReserva from './ConfirmacionReserva';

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
