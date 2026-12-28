FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
ENV REACT_APP_API_URL=/api
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
COPY --from=build /app/build ./build
COPY frontend/server.js ./server.js
COPY RESPONSE_DELAY ./RESPONSE_DELAY
EXPOSE 80
CMD ["node", "server.js"]
