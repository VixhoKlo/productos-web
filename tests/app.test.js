const request = require('supertest');
const { createApp } = require('../src/app');
const { escapeHtml } = require('../src/vistas');

const API = 'http://api-falsa';

function respuesta(status, cuerpo) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

describe('GET /health', () => {
  it('responde ok', async () => {
    const app = createApp({ apiUrl: API, fetchFn: jest.fn() });
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /', () => {
  it('muestra los productos de la API', async () => {
    const fetchFn = jest.fn().mockResolvedValue(
      respuesta(200, [{ id: 1, nombre: 'Teclado', precio: 15990 }])
    );
    const app = createApp({ apiUrl: API, fetchFn });

    const res = await request(app).get('/');

    expect(fetchFn).toHaveBeenCalledWith(`${API}/api/productos`);
    expect(res.status).toBe(200);
    expect(res.text).toContain('Teclado');
    expect(res.text).toContain('$15990');
  });

  it('escapa el HTML de los nombres', async () => {
    const fetchFn = jest.fn().mockResolvedValue(
      respuesta(200, [{ id: 1, nombre: '<script>x</script>', precio: 1 }])
    );
    const res = await request(createApp({ apiUrl: API, fetchFn })).get('/');
    expect(res.text).not.toContain('<script>x</script>');
    expect(res.text).toContain('&lt;script&gt;');
  });

  it('responde 502 si la API devuelve error', async () => {
    const fetchFn = jest.fn().mockResolvedValue(respuesta(500, {}));
    const res = await request(createApp({ apiUrl: API, fetchFn })).get('/');
    expect(res.status).toBe(502);
    expect(res.text).toContain('500');
  });

  it('responde 502 si la API no está disponible', async () => {
    const fetchFn = jest.fn().mockRejectedValue(new Error('ECONNREFUSED'));
    const res = await request(createApp({ apiUrl: API, fetchFn })).get('/');
    expect(res.status).toBe(502);
    expect(res.text).toContain('ECONNREFUSED');
  });
});

describe('POST /productos', () => {
  it('crea el producto en la API y redirige', async () => {
    const fetchFn = jest.fn().mockResolvedValue(respuesta(201, { id: 4 }));
    const res = await request(createApp({ apiUrl: API, fetchFn }))
      .post('/productos')
      .type('form')
      .send({ nombre: 'Audífonos', precio: '24990' });

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/');
    const [url, opciones] = fetchFn.mock.calls[0];
    expect(url).toBe(`${API}/api/productos`);
    expect(JSON.parse(opciones.body)).toEqual({ nombre: 'Audífonos', precio: 24990 });
  });

  it('muestra el error de validación de la API', async () => {
    const fetchFn = jest.fn().mockResolvedValue(respuesta(400, { error: 'El nombre es obligatorio' }));
    const res = await request(createApp({ apiUrl: API, fetchFn }))
      .post('/productos')
      .type('form')
      .send({ nombre: '', precio: '1' });
    expect(res.status).toBe(400);
    expect(res.text).toContain('El nombre es obligatorio');
  });

  it('responde 502 si la API no está disponible', async () => {
    const fetchFn = jest.fn().mockRejectedValue(new Error('ECONNREFUSED'));
    const res = await request(createApp({ apiUrl: API, fetchFn }))
      .post('/productos')
      .type('form')
      .send({ nombre: 'X', precio: '1' });
    expect(res.status).toBe(502);
  });
});

describe('escapeHtml', () => {
  it('escapa los caracteres especiales', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'
    );
  });
});
