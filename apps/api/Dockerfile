FROM node:22-alpine AS builder
WORKDIR /workspace

COPY packages/shared ./packages/shared
RUN cd packages/shared && npm install && npm run build

COPY apps/api/package*.json ./apps/api/
RUN cd apps/api && npm install

COPY apps/api ./apps/api
RUN cd apps/api && npm run build

FROM node:22-alpine
WORKDIR /workspace
ENV NODE_ENV=production

COPY --from=builder /workspace/packages/shared ./packages/shared
COPY --from=builder /workspace/apps/api/package*.json ./apps/api/
COPY --from=builder /workspace/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder /workspace/apps/api/dist ./apps/api/dist

WORKDIR /workspace/apps/api
EXPOSE 5000
CMD ["node", "dist/main.js"]
