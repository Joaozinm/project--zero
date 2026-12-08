FROM node:24-alpine

WORKDIR /app

# Run as a non-root user.
RUN addgroup -S app && adduser -S app -G app

COPY package.json package-lock.json* ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

USER app

EXPOSE 8080

CMD ["node", "dist/server.js"]
