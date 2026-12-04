const express = require('express');
const { escapeHtml, paginaProductos, paginaError } = require('./vistas');

// fetchFn se inyecta para poder simular la API en los tests.
function createApp({ apiUrl, fetchFn = fetch }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.urlencoded({ extended: false }));

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', servicio: 'productos-web' });
  });

  app.get('/', async (req, res) => {
    try {
      const respuesta = await fetchFn(`${apiUrl}/api/productos`);
      if (!respuesta.ok) {
        throw new Error(`La API respondió ${respuesta.status}`);
      }
      const productos = await respuesta.json();
      res.send(paginaProductos(productos));
    } catch (err) {
      res.status(502).send(paginaError(`No se pudo obtener los productos: ${escapeHtml(err.message)}`));
    }
  });

  app.post('/productos', async (req, res) => {
    const nombre = req.body.nombre;
    const precio = Number(req.body.precio);
    try {
      const respuesta = await fetchFn(`${apiUrl}/api/productos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, precio }),
      });
      if (!respuesta.ok) {
        const cuerpo = await respuesta.json();
        return res.status(400).send(paginaError(escapeHtml(cuerpo.error)));
      }
      return res.redirect('/');
    } catch (err) {
      return res.status(502).send(paginaError(`No se pudo crear el producto: ${escapeHtml(err.message)}`));
    }
  });

  return app;
}

module.exports = { createApp };
