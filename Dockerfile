# Stage 1: build the app
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: serve the build and the /api logging endpoints with one tiny
# dependency-free Node server (server/index.mjs). Plain-text logs are written
# to /data — mount a volume there to keep them across rebuilds:
#   docker run -d -p 80:80 -v apocrypha-data:/data apocrypha
FROM node:20-alpine
WORKDIR /app
COPY server ./server
COPY --from=build /app/dist ./dist
RUN mkdir -p /data && chown node:node /data
ENV NODE_ENV=production \
    PORT=80 \
    APOCRYPHA_DATA_DIR=/data
USER node
VOLUME ["/data"]
EXPOSE 80
CMD ["node", "server/index.mjs"]
