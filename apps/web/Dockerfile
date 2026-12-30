FROM node:22-alpine AS builder
WORKDIR /workspace

COPY packages/shared ./packages/shared
RUN cd packages/shared && npm install && npm run build

COPY apps/web/package*.json ./apps/web/
RUN cd apps/web && npm install

COPY apps/web ./apps/web
ARG API_PROXY_TARGET=http://api:5000
ENV API_PROXY_TARGET=$API_PROXY_TARGET
RUN cd apps/web && npm run build

FROM node:22-alpine
WORKDIR /workspace
ENV NODE_ENV=production

COPY --from=builder /workspace/packages/shared ./packages/shared
COPY --from=builder /workspace/apps/web ./apps/web

WORKDIR /workspace/apps/web
EXPOSE 3000
CMD ["npm", "run", "start"]
