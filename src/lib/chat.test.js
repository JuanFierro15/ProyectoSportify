import {
  MAX_TURNOS,
  MAX_MENSAJE,
  CLAVE_SESION,
  TEXTO_ERROR_CHAT,
  SUGERENCIAS_INICIALES,
  mensajeBienvenida,
  crearId,
  horaLocal,
  contextoChat,
  historialParaEnviar,
  normalizarRespuesta,
  parsearConversacion,
  precioTexto,
  rangoHoras,
  detectarSiNo,
  mensajeReservaHecha,
  mensajeChoque,
  mensajeCancelacionHecha,
  marcarReservasDescartadas,
} from './chat';

describe('constantes y valores iniciales', () => {
  test('exporta las constantes de configuración esperadas', () => {
    expect(MAX_TURNOS).toBe(20);
    expect(MAX_MENSAJE).toBe(500);
    expect(CLAVE_SESION).toBe('sportify_chat_v1');
    expect(TEXTO_ERROR_CHAT).toBe('No pude responder ahora. Intenta de nuevo en un momento.');
    expect(SUGERENCIAS_INICIALES).toHaveLength(3);
  });

  test('mensajeBienvenida trae bienvenida true y 3 sugerencias', () => {
    const bienvenida = mensajeBienvenida();
    expect(bienvenida.id).toBe('bienvenida');
    expect(bienvenida.rol).toBe('bot');
    expect(bienvenida.bienvenida).toBe(true);
    expect(bienvenida.accion).toBeNull();
    expect(bienvenida.sugerencias).toHaveLength(3);
    expect(bienvenida.sugerencias).toEqual(SUGERENCIAS_INICIALES);
  });

  test('crearId genera identificadores no vacíos y únicos', () => {
    const id1 = crearId();
    const id2 = crearId();
    expect(typeof id1).toBe('string');
    expect(id1.length).toBeGreaterThan(0);
    expect(id1).not.toBe(id2);
  });
});

describe('horaLocal', () => {
  test('formatea horas y minutos con ceros a la izquierda', () => {
    expect(horaLocal(new Date(2026, 9, 12, 7, 5))).toBe('07:05');
  });

  test('formatea correctamente horas de la tarde', () => {
    expect(horaLocal(new Date(2026, 9, 12, 18, 30))).toBe('18:30');
  });
});

describe('contextoChat', () => {
  test('arma el contexto con fechaHoy, horaActual, canchas depuradas y disponibilidad', () => {
    const dias = ['2026-10-12', '2026-10-13'];
    const canchas = [
      {
        id: 'voley-1',
        nombre: 'Cancha Vóley playa 1',
        deporte: 'voley-playa',
        precioHora: 45000,
        horas: ['08:00', '09:00'],
        descripcion: 'x',
      },
      {
        id: 'padel-1',
        nombre: 'Pista Pádel 1',
        deporte: 'padel',
        precioHora: 55000,
        horas: ['08:00', '09:00'],
        descripcion: 'pista cubierta',
      },
    ];

    const mockDisponibilidad = (canchaId, fecha) => [
      { hora: '08:00', disponible: false },
      { hora: '09:00', disponible: true },
    ];

    const ahora = new Date(2026, 9, 12, 10, 15);
    const resultado = contextoChat({
      dias,
      canchas,
      disponibilidad: mockDisponibilidad,
      ahora,
    });

    expect(resultado.fechaHoy).toBe('2026-10-12');
    expect(resultado.horaActual).toBe('10:15');
    expect(resultado.canchas).toBeUndefined();

    expect(resultado.disponibilidad).toHaveLength(4);
    expect(resultado.disponibilidad).toEqual([
      { canchaId: 'voley-1', fecha: '2026-10-12', franjasLibres: ['09:00'] },
      { canchaId: 'voley-1', fecha: '2026-10-13', franjasLibres: ['09:00'] },
      { canchaId: 'padel-1', fecha: '2026-10-12', franjasLibres: ['09:00'] },
      { canchaId: 'padel-1', fecha: '2026-10-13', franjasLibres: ['09:00'] },
    ]);
  });
});

describe('historialParaEnviar', () => {
  test('excluye bienvenida y errores, conserva orden, recorta a 20 y limita a 1500 caracteres', () => {
    const textoLargo = 'a'.repeat(1600);
    const mensajes = [
      { id: '1', rol: 'bot', texto: 'Hola', bienvenida: true },
      { id: '2', rol: 'bot', texto: 'Fallo', error: true },
    ];

    for (let i = 1; i <= 25; i++) {
      mensajes.push({
        id: `m-${i}`,
        rol: i % 2 === 0 ? 'bot' : 'usuario',
        texto: i === 25 ? textoLargo : `Mensaje ${i}`,
      });
    }

    const resultado = historialParaEnviar(mensajes);

    expect(resultado).toHaveLength(20);
    expect(resultado[0].texto).toBe('Mensaje 6');
    expect(resultado[19].texto).toBe('a'.repeat(1500));
    expect(resultado[19].texto).toHaveLength(1500);
    expect(resultado.some((m) => m.texto === 'Hola')).toBe(false);
    expect(resultado.some((m) => m.texto === 'Fallo')).toBe(false);
  });
});

describe('normalizarRespuesta', () => {
  test('devuelve null con {}, con { respuesta: "" } y con texto plano', () => {
    expect(normalizarRespuesta({})).toBeNull();
    expect(normalizarRespuesta({ respuesta: '' })).toBeNull();
    expect(normalizarRespuesta({ respuesta: '   ' })).toBeNull();
    expect(normalizarRespuesta('texto')).toBeNull();
    expect(normalizarRespuesta(null)).toBeNull();
  });

  test('recorta a 3 sugerencias cuando llegan 5', () => {
    const json = {
      respuesta: 'Información general',
      sugerencias: ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco'],
    };
    const resultado = normalizarRespuesta(json);
    expect(resultado.respuesta).toBe('Información general');
    expect(resultado.sugerencias).toEqual(['Uno', 'Dos', 'Tres']);
    expect(resultado.accion).toBeNull();
  });

  test('accion sin tipo se convierte en null y ABRIR_SECCION se conserva', () => {
    const sinTipo = {
      respuesta: 'Hola',
      accion: { detalle: 'sin tipo' },
    };
    expect(normalizarRespuesta(sinTipo).accion).toBeNull();

    const conTipo = {
      respuesta: 'Abriendo canchas',
      accion: { tipo: 'ABRIR_SECCION', seccion: 'canchas', deporte: 'padel' },
    };
    expect(normalizarRespuesta(conTipo).accion).toEqual({
      tipo: 'ABRIR_SECCION',
      seccion: 'canchas',
      deporte: 'padel',
    });
  });
});

describe('parsearConversacion', () => {
  test('devuelve null con no json, con [] y con un elemento sin id', () => {
    expect(parsearConversacion('no json')).toBeNull();
    expect(parsearConversacion('[]')).toBeNull();
    expect(
      parsearConversacion(
        JSON.stringify([{ rol: 'usuario', texto: 'Hola sin id' }])
      )
    ).toBeNull();
    expect(
      parsearConversacion(
        JSON.stringify([{ id: '', rol: 'usuario', texto: 'Id vacío' }])
      )
    ).toBeNull();
    expect(
      parsearConversacion(
        JSON.stringify([{ id: '1', rol: 'invalido', texto: 'Rol inválido' }])
      )
    ).toBeNull();
  });

  test('devuelve el arreglo con un caso válido', () => {
    const conversacion = [
      { id: '1', rol: 'usuario', texto: '¿Tienen cancha hoy?' },
      { id: '2', rol: 'bot', texto: 'Sí, tenemos disponibilidad.' },
    ];
    expect(parsearConversacion(JSON.stringify(conversacion))).toEqual(conversacion);
  });
});

describe('mensajes y textos de reserva y cancelación en chat', () => {
  test('detectarSiNo detecta respuestas afirmativas, negativas y descarta otras', () => {
    // Sin tipo: comportamiento previo idéntico
    expect(detectarSiNo('Sí')).toBe('si');
    expect(detectarSiNo('¡Dale!')).toBe('si');
    expect(detectarSiNo('sí, confirmo')).toBe('si');
    expect(detectarSiNo('listo.')).toBe('si');
    expect(detectarSiNo('No')).toBe('no');
    expect(detectarSiNo('no, gracias')).toBe('no');
    expect(detectarSiNo('cancelar')).toBe('no');
    expect(detectarSiNo('sí, pero a las 10')).toBeNull();
    expect(detectarSiNo('quiero otra hora')).toBeNull();
    expect(detectarSiNo('')).toBeNull();

    // Con 'cancelacion': cancelar confirma la cancelación
    expect(detectarSiNo('cancelar', 'cancelacion')).toBe('si');
    expect(detectarSiNo('cancela', 'cancelacion')).toBe('si');
    expect(detectarSiNo('Cancelar.', 'cancelacion')).toBe('si');
    expect(detectarSiNo('sí, cancélala', 'cancelacion')).toBe('si');
    expect(detectarSiNo('no', 'cancelacion')).toBe('no');

    // Con 'reserva': cancelar rechaza la propuesta de reserva
    expect(detectarSiNo('cancelar', 'reserva')).toBe('no');
    expect(detectarSiNo('cancela', 'reserva')).toBe('no');
    expect(detectarSiNo('sí', 'reserva')).toBe('si');

    // Con 'opciones': cancelar no es ni sí ni no
    expect(detectarSiNo('cancelar', 'opciones')).toBeNull();
    expect(detectarSiNo('cancela', 'opciones')).toBeNull();
    expect(detectarSiNo('no', 'opciones')).toBe('no');
  });

  test('mensajeReservaHecha con total 45000 contiene abono del 50%, medios, teléfono y código', () => {
    const texto = mensajeReservaHecha({
      canchaNombre: 'Cancha Vóley playa 1',
      fecha: '2026-10-12',
      horas: ['09:00'],
      codigo: 'SPF-TEST01',
      total: 45000,
    });
    expect(texto).toContain('$45.000');
    expect(texto).toContain('50 %');
    expect(texto).toContain('$22.500');
    expect(texto).toContain('Nequi o Transferencia Bancolombia');
    expect(texto).toContain('310 774 0572');
    expect(texto).toContain('SPF-TEST01');
  });

  test('mensajeChoque lista franjas libres o avisa que no hay disponibles', () => {
    const conLibres = mensajeChoque({
      canchaNombre: 'Pista Pádel 1',
      fecha: '2026-10-12',
      libres: ['10:00', '13:00'],
    });
    expect(conLibres).toContain('10:00 a. m., 1:00 p. m.');

    const sinLibres = mensajeChoque({
      canchaNombre: 'Pista Pádel 1',
      fecha: '2026-10-12',
      libres: [],
    });
    expect(sinLibres).toContain('ya no tiene franjas libres');
  });

  test('rangoHoras calcula de inicio a fin de la franja', () => {
    expect(rangoHoras(['09:00', '10:00'])).toBe('de 9:00 a. m. a 11:00 a. m.');
  });

  test('precioTexto formatea valores a pesos colombianos sin espacios', () => {
    expect(precioTexto(120000)).toBe('$120.000');
  });

  test('normalizarRespuesta quita el doble punto del modelo y respeta los puntos suspensivos', () => {
    expect(normalizarRespuesta({ respuesta: 'Abrimos de 8:00 a. m. a 9:00 p. m..' }).respuesta).toBe(
      'Abrimos de 8:00 a. m. a 9:00 p. m.'
    );
    expect(normalizarRespuesta({ respuesta: 'Déjame ver...' }).respuesta).toBe('Déjame ver...');
  });

  test('los textos fijos no dejan doble punto después de "a. m." / "p. m."', () => {
    const hecha = mensajeReservaHecha({
      canchaNombre: 'Cancha Vóley playa 1',
      fecha: '2026-10-13',
      horas: ['15:00'],
      codigo: 'SPF-TEST01',
      total: 45000,
    });
    expect(hecha).toContain('de 3:00 p. m. a 4:00 p. m. Código: SPF-TEST01.');
    expect(hecha).not.toMatch(/\.\./);
    expect(mensajeChoque({ canchaNombre: 'Pista Pádel 1', fecha: '2026-10-13', libres: ['13:00'] })).not.toMatch(/\.\./);
    expect(mensajeCancelacionHecha({ canchaNombre: 'Cancha Vóley playa 1', fecha: '2026-10-13', horas: ['15:00'] })).toContain(
      'a 4:00 p. m. La franja quedó libre.'
    );
  });
});


describe('marcarReservasDescartadas', () => {
  const tarjeta = { id: 't', rol: 'bot', texto: 'Te propongo:', estado: 'confirmada', codigo: 'SPF-AAA' };
  const hecha = { id: 'h', rol: 'bot', texto: 'Quedó confirmada', comprobante: { codigo: 'SPF-AAA' } };
  const otra = { id: 'o', rol: 'bot', texto: 'Quedó confirmada', comprobante: { codigo: 'SPF-BBB' } };
  const usuario = { id: 'u', rol: 'usuario', texto: 'sí' };

  test('cambia solo el mensaje y la tarjeta de la reserva descartada', () => {
    const [t, h, o, u] = marcarReservasDescartadas([tarjeta, hecha, otra, usuario], new Set(['SPF-AAA']));
    expect(t).toEqual({ ...tarjeta, estado: 'fallida' });
    expect(h).toEqual({
      id: 'h',
      rol: 'bot',
      texto: 'Tu reserva con código SPF-AAA no pudo completarse porque el horario se ocupó antes de quedar registrada.',
    });
    expect(o).toBe(otra);
    expect(u).toBe(usuario);
  });

  test('un aviso sin código o de una reserva ajena al chat no cambia nada', () => {
    const mensajes = [tarjeta, hecha, otra, usuario];
    expect(marcarReservasDescartadas(mensajes, new Set([null, undefined, 'SPF-ZZZ']))).toBe(mensajes);
  });

  test('repetir el aviso de una reserva ya marcada devuelve el mismo arreglo', () => {
    const codigos = new Set(['SPF-AAA']);
    const marcados = marcarReservasDescartadas([tarjeta, hecha, otra, usuario], codigos);
    expect(marcarReservasDescartadas(marcados, codigos)).toBe(marcados);
  });
});
