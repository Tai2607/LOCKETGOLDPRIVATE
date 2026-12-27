FROM oven/bun:1.4.4-alpine

WORKDIR /app

COPY package.json ./
RUN bun install --production || true

COPY . .

ENV PORT=3000
EXPOSE 3000 8443

CMD ["bun", "run", "index.tsx"]
