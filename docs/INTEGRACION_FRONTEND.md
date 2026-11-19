# Planly — integración con feature-modules (ZIP actualizado)

Base: `ft_transcendence-feature-modules (1).zip`, archivos fechados el 16/11/2026. Se han incorporado los cambios frontend de la entrega anterior sin sustituir el backend, Prisma, migraciones, Nginx, ni scripts de backup. Tampoco se ha cambiado la identidad visual. Las credenciales que estaban en `.env.example` se han sustituido por placeholders; no son valores de producción. Si eran reales, rotar JWT y secreto OAuth y eliminar del historial según el procedimiento de seguridad del equipo. Conservar el `.env` local de desarrollo de cada integrante, no subirlo a Git. Para entorno nuevo, configurar las credenciales OAuth reales y un JWT_SECRET aleatorio (p. ej. `openssl rand -hex 32`).

## M6 y M7: contratos verificados en el código del backend recibido

- Socket namespace `/notifications` con cookie HttpOnly, path `/socket.io`. El proveedor global se monta al entrar en sesión; se desmonta al salir. `presence:update` recibe `{ userId, online }` sólo para amigos según el gateway; `notification:new` provoca actualización REST. Sin polling de 30 s para notificaciones. Actualiza también al recuperar foco, abrir campana y después de acciones locales de eventos/amigos/perfil.
- `GET /friends` incluye `online: boolean`, `GET /users/:id` incluye `online: boolean | null` (null cuando no sois amigos). El frontend no muestra estado para null. Cuando el socket está desconectado se muestra estado no disponible.
- `GET /notifications`: hasta 50 filas ordenadas por fecha descendente, cada una con id, type, data, readAt, createdAt.
- `GET /notifications/unread-count`: `{ "count": 12 }`, incluso cuando hay más de 50 filas.
- `POST /notifications/:id/read`: `{ "read": true }`.
- `POST /notifications/read-all`: `{ "count": 12 }`.
- Siete tipos: FRIEND_REQUEST, FRIEND_ACCEPTED, EVENT_INVITATION, EVENT_UPDATED, EVENT_DELETED, EVENT_REMOVED, EVENT_JOINED; textos usan data.eventTitle y data.from. Las eliminaciones y retiradas llevan al listado, no a un evento inaccesible.
- Toasts en operaciones de eventos, invitaciones, asistencia, amistad y edición de perfil. Validar errores en todas las operaciones.
- La lista de avisos del servidor tiene límite de 50; contador usa la consulta real, no la longitud de la lista. El servidor recibido no emite un evento específico de eliminación de avisos; el cliente refresca con las operaciones locales y al abrir/focalizar. Sincronización inmediata de borrados entre pestañas sigue necesitando un evento del servidor si se exige.

## M11: estado

Se conserva `StatusPage.tsx` y `services/health.ts` del ZIP nuevo, que ya consultan GET /api/health y entienden respuestas 503. Se muestran uptime y checks database/storage/backups; no se inventa un campo de versión que ese backend no devuelve. Se conserva ruta pública /status, footer, contenedor backup y healthcheck. Probar backups/restore con el responsable de backend.

## Otros módulos

M8: no hay controladores 2FA en este backend. Panel y login preparados; flag false. Acordar contrato real, segundo paso OAuth y límites. No activar hasta que backend valide.

M9: GET /events sigue devolviendo array y no lee parámetros de búsqueda. Explorar tiene filtros locales, rango español, ordenación y paginación local; rama remota preparada (flag false). Acordar valores de sort, semántica de rango/zona horaria, pageSize y shape items/total/page. No contar el módulo como validado.

M12 (transferencia), M13 (grupos), M14 (huecos libres), M18 (RGPD), M21 (chat avanzado): interfaces y contratos propuestos, flags false. El DELETE /users/me ya existe pero no es el contrato RGPD completo y no se activa ese panel. No hay envío de confirmaciones completo. M14 aún necesita algoritmo y selección de grupo; M21 incluye requisitos de juego que quizá no aplican a Planly.

M15: componentes compartidos y documentación añadidos; verificar 10 componentes reutilizados de verdad en las pantallas.

M17: sólo traducción parcial de navegación, no de toda la app. M19: manifest, iconos y fallback público sin red; service worker desactivado por defecto (`VITE_PWA_PREVIEW=false`); no se cachean datos privados. M20: foco de diálogos, labels y salto al contenido; no equivale a auditoría WCAG completa. M10: ejecutar pruebas reales Firefox y Edge además de Chrome. M16 API pública es tarea backend.

## Cómo probar

Mantener `.env` existente, poner `VITE_NOTIFICATIONS_API=true` (por defecto true en Compose), dejar los demás flags false. Desde raíz `docker compose up -d --build` si ya tenéis certificados. En instalación inicial consultar `Makefile` y generar certificados/entorno con vuestro target de inicio. No ejecutar `make demo` si queréis conservar datos. Abrir https://localhost:8080. La página `/status` no tiene flag.

1. Dos perfiles de navegador distintos; entrar con amigos. El otro debe ver online en Amigos y perfil aunque la campana esté cerrada. Cerrar sesión en uno y comprobar offline; con dos pestañas comprobar que sólo se marca offline al cerrar la última conexión. Probar perfil no amigo (sin estado).
2. Enviar/aceptar solicitud, invitar a evento, editarlo, eliminarlo, quitar invitado y apuntarse. Ver cada tipo de notificación en el destinatario. Abrir lista y probar marcar uno/todos; después recargar. Ver en Network que POST devuelve 2xx y no hay polling de notificaciones.
3. Desconectar red y reconectar para comprobar presencia y recuperación de avisos. Verificar cambio de cuenta sin datos residuales.
4. Probar filtros locales y luego, al tener API, paginación y ordenación real. Probar página de estado con servicios disponibles y escenario controlado de caída.
5. Revisar permisos de conversaciones del backend según informe; no se han cambiado. No probar con datos personales reales sin cerrar esa revisión.
6. `cd apps/frontend && pnpm install --frozen-lockfile && pnpm run build && pnpm run lint`; realizar pruebas del documento `PRUEBAS_NAVEGADORES.md`.

Validación disponible aquí: comprobación estática de sintaxis/importaciones/ZIP y comparación de backend. No hay Docker ni pnpm/dependencias instaladas en este entorno, por lo que no se garantiza typecheck, ejecución ni validación de módulos.
