// Plantillas HTML simples, sin motor de vistas.

function escapeHtml(texto) {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function layout(contenido) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Productos</title>
  <style>
    body { font-family: sans-serif; max-width: 640px; margin: 2rem auto; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border-bottom: 1px solid #ccc; padding: .4rem; text-align: left; }
    form { margin-top: 1.5rem; display: flex; gap: .5rem; }
  </style>
</head>
<body>
  <h1>Productos</h1>
  ${contenido}
</body>
</html>`;
}

function paginaProductos(productos) {
  const filas = productos
    .map((p) => `<tr><td>${escapeHtml(p.id)}</td><td>${escapeHtml(p.nombre)}</td><td>$${escapeHtml(p.precio)}</td></tr>`)
    .join('');
  return layout(`
  <table>
    <thead><tr><th>ID</th><th>Nombre</th><th>Precio</th></tr></thead>
    <tbody>${filas}</tbody>
  </table>
  <form method="post" action="/productos">
    <input name="nombre" placeholder="Nombre" required>
    <input name="precio" type="number" min="0" placeholder="Precio" required>
    <button type="submit">Agregar</button>
  </form>`);
}

// El mensaje debe venir ya escapado.
function paginaError(mensaje) {
  return layout(`<p>${mensaje}</p><p><a href="/">Volver</a></p>`);
}

module.exports = { escapeHtml, paginaProductos, paginaError };
