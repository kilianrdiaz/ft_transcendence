FROM node:24-alpine AS build
WORKDIR /app
RUN npm install -g pnpm@12.9.1
COPY package.json pnpm-lock.yaml ./
ARG VITE_NOTIFICATIONS_API=false
ARG VITE_2FA_API=false
ENV VITE_NOTIFICATIONS_API=$VITE_NOTIFICATIONS_API
ENV VITE_2FA_API=$VITE_2FA_API
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 443
CMD ["nginx", "-g", "daemon off;"]
