FROM node:24-alpine

WORKDIR /app
ENV NODE_ENV=production

# Instalar solo dependencias de producción (aprovecha la caché de capas)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src

# No correr como root
USER node

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=3s --retries=3 \
  CMD wget -qO- http://localhost:8080/health || exit 1

CMD ["node", "src/server.js"]
