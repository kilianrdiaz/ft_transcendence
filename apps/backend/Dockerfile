FROM node:24-alpine
WORKDIR /app
RUN npm install -g pnpm@12.9.1
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm prisma generate
RUN pnpm run build
EXPOSE 3000
CMD ["sh", "-c", "pnpm prisma migrate deploy && exec node dist/main.js"]
