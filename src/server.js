const { createApp } = require('./app');

const PORT = process.env.PORT || 8080;
const API_URL = process.env.API_URL || 'http://localhost:3000';

createApp({ apiUrl: API_URL }).listen(PORT, () => {
  console.log(`productos-web escuchando en el puerto ${PORT} (API: ${API_URL})`);
});
