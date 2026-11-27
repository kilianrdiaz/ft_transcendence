FROM node:24-alpine AS build
WORKDIR /app
RUN npm install -g pnpm@12.9.1
COPY package.json pnpm-lock.yaml ./
ARG VITE_NOTIFICATIONS_API=true
ARG VITE_2FA_API=false
ARG VITE_HEALTH_API=false
ARG VITE_AVAILABILITY_API=false
ARG VITE_GDPR_API=false
ARG VITE_I18N_PREVIEW=false
ENV VITE_NOTIFICATIONS_API=$VITE_NOTIFICATIONS_API
ENV VITE_2FA_API=$VITE_2FA_API
ENV VITE_HEALTH_API=$VITE_HEALTH_API
ENV VITE_AVAILABILITY_API=$VITE_AVAILABILITY_API
ENV VITE_GDPR_API=$VITE_GDPR_API
ENV VITE_I18N_PREVIEW=$VITE_I18N_PREVIEW
ARG VITE_PWA_PREVIEW=false
ENV VITE_PWA_PREVIEW=$VITE_PWA_PREVIEW
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
RUN chmod -R a+rX /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 443
CMD ["nginx", "-g", "daemon off;"]
