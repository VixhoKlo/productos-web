# productos-web

Aplicación web (Node.js + Express) que muestra y crea productos llamando a
[productos-api](../productos-api). La URL de la API se configura con la variable `API_URL`.

## Desarrollo

```bash
npm install
npm test                                   # tests + cobertura en coverage/lcov.info
API_URL=http://localhost:3000 npm start    # http://localhost:8080
```

## Despliegue con Docker

Primero debe estar desplegada la API del mismo ambiente.

| Ambiente | Comando                                                              | Puerto | API usada |
|----------|----------------------------------------------------------------------|--------|-----------|
| dev      | `docker compose -p productos-web-dev --env-file .env.dev up -d --build`   | 8081 | 3001 |
| prod     | `docker compose -p productos-web-prod --env-file .env.prod up -d --build` | 8082 | 3002 |

Ambos ambientes pueden correr al mismo tiempo.
