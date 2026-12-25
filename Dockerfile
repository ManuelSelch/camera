FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev \
    && install -d -o node -g node -m 0700 /app/data
COPY server.js notify.js ./

USER node
EXPOSE 3006
CMD ["node", "server.js"]
