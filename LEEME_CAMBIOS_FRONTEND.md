# Planly — Implementación frontend (lista de 16 tareas)

Base: `ft_transcendence-feature-modules.zip` compartido el 10/11/2026. Los cambios están en React + TypeScript; se ha conservado el backend NestJS recibido para evitar conflictos con los responsables de backend A/B.

## Tareas implementadas en frontend

| Nº | Tarea | Archivo(s) | Estado |
|---|---|---|---|
| 1 | Mis eventos muestra `owned` | `pages/MyEventsPage.tsx` | Ya existía, verificado |
| 2 | Color de toda la tarjeta / evento del calendario y contraste | `components/events/EventCard.tsx`, `components/calendar/SocialCalendar.tsx`, `utils/eventColors.ts` | Implementado |
| 3 | Login con 42 y error `?error=42` | `pages/AuthPage.tsx` | Implementado. OAuth requiere credenciales del backend |
| 4 | Eliminar amistad con confirmación | `services/friends.ts`, `pages/FriendsPage.tsx` | Implementado con DELETE ya existente |
| 5 | Perfil público con botones de relación y eventos visibles | `pages/PublicProfilePage.tsx`, `services/users.ts`, `App.tsx` | Implementado. Requiere GET /users/:id y /users/:id/events, presentes en la rama recibida |
| 6 | Biografía editar/ver | `pages/ProfilePage.tsx`, `PublicProfilePage.tsx` | Implementado |
| 7 | Quitar invitado si eres el dueño | `EventDetailsDialog.tsx`, `AppProvider.tsx`, `services/events.ts` | Implementado, conectado a DELETE existente |
| 8 | Campana, lista y marcar como leídas | `NotificationsBell.tsx`, `services/notifications.ts` | UI + fallback provisional; persistencia central pendiente backend A |
| 9 | Buscar con texto, categoría, fecha, visibilidad, usuarios | `pages/ExplorePage.tsx` | Implementado con filtro local de eventos accesibles y búsqueda API de usuarios |
| 10 | 2FA configurar, QR, código, desactivar; login segundo paso | `TwoFactorPanel.tsx`, `AuthProvider.tsx`, `AuthPage.tsx`, `services/auth.ts` | UI preparada; requiere rutas backend B; nunca simular la verificación de seguridad |
| 11 | Privacidad y términos | `PrivacyPage.tsx`, `TermsPage.tsx`, `App.tsx`, pies de página | Implementado como contenido académico. Revisar identidad/contacto antes de publicar |
| 12 | Login email o username | `AuthPage.tsx` | Implementado |
| 13 | Username `[A-Za-z0-9_-]{3,20}` | `AuthPage.tsx` | Implementado |
| 14 | Eliminar token `cookie-session` | `AuthProvider`, `AppProvider`, pages y services, `socket.ts` | Implementado; cookies HttpOnly para REST y Socket.IO |
| 15 | Lockfile y `--frozen-lockfile` | `apps/frontend/pnpm-lock.yaml`, `apps/frontend/Dockerfile` | Lockfile conservado: YA contiene todas las dependencias del package.json; Dockerfile usa frozen |
| 16 | Validaciones/consola | Formularios y componentes | Validaciones HTML/TS, errores de peticiones gestionados; pruebas reales de Chrome y compilación pendientes |

## Inicio

Desde la raíz del proyecto:

```sh
# Haz copia o un commit antes de mezclar con el repo de tus compañeros
cp .env.example .env  # solo si todavía no tienes .env
# completa las variables obligatorias en .env
make up
```

La configuración Docker expone HTTPS en el puerto `8080` (es `https://localhost:8080`, NO `http://localhost:8080`). Con certificado autofirmado de desarrollo, el navegador pedirá confiar en él. Si vuestro Makefile ofrece otro puerto, comprobadlo con `docker compose ps`.

Para revisar **solo** el frontend:

```sh
cd apps/frontend
corepack enable
pnpm install --frozen-lockfile
pnpm run build
pnpm run lint
```

En este ZIP no se han introducido paquetes nuevos: por eso se reutiliza el lockfile ya generado. Si vuestro equipo cambia dependencias, ejecutad `pnpm install --no-frozen-lockfile` en local, confirmad el lockfile nuevo y después restaurad la instalación frozen para Docker.

## Contratos backend pendientes

Leer `docs/BACKEND_2FA_NOTIFICATIONS.md`. Las funcionalidades visuales 8 y 10 están conectadas a contratos documentados, pero **todavía no son módulos de seguridad/notificaciones completos** hasta que backend A/B entregue y pruebe su implementación.

### Dos modos para la campana

- Predeterminado (`VITE_NOTIFICATIONS_API=false`): construye avisos a partir de `GET /friends/requests` y `GET /invitations`, y guarda las marcas de lectura **solo en localStorage del navegador**. Se advierte explícitamente de esta limitación. No sustituye el sistema de notificaciones del backend.
- Real (`VITE_NOTIFICATIONS_API=true` en `.env` **al compilar**): usa `GET /notifications`, `PATCH /notifications/:id/read` y `PATCH /notifications/read-all`. Abre el navegador tras reconstruir las imágenes con `docker compose up --build -d`.

### 2FA

`VITE_2FA_API=false` oculta los controles inseguros hasta que backend B haya implementado y verificado los endpoints. Al ponerla en `true`, el panel de Perfil consulta el estado y permite activar/desactivar. El segundo paso de login está preparado para una respuesta `requiresTwoFactor` del backend. La implementación TOTP, el almacenamiento de claves y la validación son **exclusivamente responsabilidad del servidor**.

## Pruebas manuales prioritarias

1. `make up`, abrir app, login con email y con username; salir y volver a entrar.
2. Registrar username de 3 y de 20 caracteres; rechazar 2, 21, espacios, `.` y `@`.
3. Crear evento, seleccionar amarillo y lila; verificar tarjeta y evento de FullCalendar en oscuro y claro.
4. Revisar `/my-events`: evento propio aunque no tenga asistentes.
5. En Amigos, buscar usuario, abrir `/profile/:id`, enviar solicitud, aceptar en un segundo navegador, eliminar con confirmación.
6. En un evento propio, invitar, quitar participante y confirmar desde el segundo usuario que ya no está en el evento.
7. En Explorar, combinar categoría/fecha/visibilidad y buscar usuarios.
8. Campana sin backend A (modo provisional) y, cuando esté listo, probar `mark read` en PostgreSQL y desde otro dispositivo.
9. Con backend B listo, escanear QR, confirmar, cerrar sesión, entrar con contraseña y completar el segundo paso TOTP; comprobar código erróneo, expiración y desactivación.
10. Abrir las páginas `/privacy` y `/terms` antes de registrarse y desde el pie dentro de la app.
11. Chrome DevTools > Console y Network: sin errores JavaScript inesperados. Probar modo oscuro, navegación teclado y móvil.

**Estado de validación del ZIP**: se ha analizado la sintaxis TypeScript/TSX y la existencia de importaciones relativas. No se ha ejecutado la instalación completa ni la aplicación Docker por limitaciones del entorno de generación; no considerarlo validado en runtime hasta superar los comandos anteriores.
