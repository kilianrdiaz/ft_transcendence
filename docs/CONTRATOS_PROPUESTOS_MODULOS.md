# Borrador histórico de contratos opcionales

**No es el contrato vigente del servidor.** Las secciones de M6, M7 y M11 del documento `INTEGRACION_FRONTEND.md` prevalecen. Para M8, M9, M12–M14, M17–M21 se trata de propuestas que deben verificarse con los compañeros.

# Planly: implementación frontend del listado de módulos (13/11/2026)

Base: `planly_tres_correcciones_commits.zip`. Fuente de requisitos: `modulos_planly.txt.pdf` (13/11/2026). Se conservan login con cookies HttpOnly, `/auth/session`, fechas españolas, colores de eventos e invitación individual. No se modifica ningún archivo de `apps/backend`, ni Prisma ni lockfiles. La base es anterior al backend descrito en el informe; no contiene los controladores de notificaciones, presencia, 2FA, búsqueda paginada ni las API opcionales. No se han añadido dependencias.

**No equivale a módulos validados.** El código de integración usa los contratos conocidos y propuestas señaladas. Activad cada módulo solo después de acordar y probar su API. No se han ejecutado Docker, pnpm, Chrome, Firefox o Edge; se ha pasado una comprobación de sintaxis TS/TSX y de JavaScript, de imports relativos y de integridad del ZIP. Revisar también tipos y lint en el entorno real.

## Reparto y estado

| Módulo | Responsable propuesto | Qué se aporta | Pendiente |
|---|---|---|---|
| M1–M5 | Ambos | Se mantiene lo existente; chat y OAuth no se sustituyen | Revisar permisos del backend de conversaciones y URI de OAuth; pruebas |
| M6 | Genis | `RealtimeProvider`, conexión `/notifications` durante toda la sesión, presencia en lista de amigos y perfil, estado desconocido si cae el socket | Activar junto con M7, verificar privacidad y reconexión con backend actualizado |
| M7 | Genis | Sin polling ni almacenamiento provisional; `POST` para lectura, 7 tipos, `data.from`, `data.eventTitle`, enlaces, toasts de mutaciones | Confirmar estructura de respuestas y payloads; probar acciones y lectura persistida |
| M8 | Genis | Se conserva panel TOTP y challenge del login existente; se añade recepción de challenge OAuth en fragmento de URL | Acordar contrato con backend B, QR real, caducidad, rate limit, confirmación y no emisión de cookie antes de verificar; probar login normal y 42 |
| M9 | Noemi | Rango DD/MM/AAAA, filtros, ordenación, paginación y total; búsqueda server-side cancelable cuando activa; búsqueda de personas mediante endpoint existente | Acordar valores de `sort`, semántica de rango y paginación; búsqueda avanzada de usuarios opcional no implementada |
| M10 | Ambos | Checklist de navegador y mejoras de foco | Ejecutar pruebas en Chrome, Firefox, Edge; documentar limitaciones; no comprobado |
| M11 | Genis | Página pública `/status`, consulta real de `/health/db` disponible; adaptador `/health` propuesto | Backend: health completo, backups automáticos y restauración probada |
| M12 | Noemi | Selección JSON/CSV/iCal, descarga, selección y validación de archivo, resultados de importación y borrado en bloque | API de formatos y validación en backend; rutas y formatos propuestos; probar archivos inválidos y permisos |
| M13 | Noemi | Página de grupos, CRUD, miembros, creación/listado de eventos; enlaces a perfil y al detalle existente | Contrato y permisos reales, edición de eventos de grupo según API y pruebas E2E |
| M14 | Noemi | Selector de amigos, fecha/hora, duración, lista de franjas, creación de evento privado a partir de un hueco | Algoritmo y contrato backend, consentimiento y privacidad de disponibilidad, soporte de grupos como selector pendiente, probar cruces de día y zonas horarias; aprobación del módulo propio |
| M15 | Noemi | Biblioteca de controles, paleta y tipografía común, componentes reutilizables; integrar con las pantallas existentes | Revisar consistencia en todas las páginas y demostrar uso real de 10 componentes |
| M16 | Backend | No se modifica | API pública con API key, rate limiting, documentación y endpoints |
| M17 | Noemi | Base i18n propia con ES/EN/CA y selector (preview desactivado) | Traducción completa de pantallas, validaciones, errores, legal, notificaciones y FullCalendar; no reclamar el punto todavía |
| M18 | Genis | Panel de solicitud, exportación y eliminación confirmada | Backend RGPD, exportación legible, reautenticación compatible con OAuth y email de confirmación; sin estos no puntúa |
| M19 | Noemi | Manifest, iconos PNG, service worker y página de aviso offline sin almacenar datos privados | Ofrecer funcionalidad útil offline con política segura, comprobar instalación con HTTPS confiable; no reclamar el punto completo todavía |
| M20 | Ambos | Foco visible, enlace saltar contenido, foco/escape en modales, etiquetas y movimiento reducido | Auditoría WCAG 2.1 AA con teclado, lector de pantalla y contraste; no equivale a conformidad |
| M21 | Genis | Componentes opcionales para bloqueo, escritura y lectura; se conserva enlace perfil e historial | Contrato servidor, autorización, persistencia recibos, política de bloqueo, reconexión; requisitos de videojuegos hacen incierta su aceptación |

## Arranque y flags

En la raíz del repositorio, conserva tu `.env` actual. No copies contraseñas de producción desde `.env.example`. La versión base expone la app en `https://localhost:8080`. Arranca con:

```sh
docker compose up -d --build
```

Los flags se inyectan en el build de Vite. Por defecto están en `false`, salvo que los actives en tu `.env`. No borres la BD con `make demo` para probar un cambio de UI. Ejemplo DESPUÉS de probar los endpoints de M6/M7 en backend:

```dotenv
VITE_NOTIFICATIONS_API=true
```

Después `docker compose up -d --build frontend`. Del mismo modo activa los demás solo cuando la API concreta esté lista:

| Variable | Módulo |
|---|---|
| VITE_NOTIFICATIONS_API | M6 y M7 (namespace /notifications) |
| VITE_2FA_API | M8 |
| VITE_ADVANCED_SEARCH_API | M9 |
| VITE_HEALTH_API | M11 /health; si false usa /health/db |
| VITE_TRANSFER_API | M12 |
| VITE_GROUPS_API | M13 |
| VITE_AVAILABILITY_API | M14 |
| VITE_I18N_PREVIEW | M17 (solo navegación parcialmente traducida) |
| VITE_GDPR_API | M18 |
| VITE_ADVANCED_CHAT_API | M21 |

El service worker de M19 solo se registra en producción y en contexto seguro. Si no se instala por el certificado autofirmado, usa un certificado de desarrollo que el navegador confíe. No se cachea API, mensajes, perfiles, eventos ni imágenes privadas. En DevTools > Application puedes desregistrarlo para depurar.

## Contratos conocidos y contratos propuestos para el backend

Todos los endpoints REST llevan prefijo `/api` y cookies HttpOnly (`credentials: include`). Los siguientes contratos son **propuestas cuando el informe no concreta el JSON**. Revisad los DTO del backend actual y el Swagger antes de activar cada flag. No son rutas que este ZIP implemente en NestJS.

### M6 / M7 (según informe)

- `GET /friends` -> array `ApiFriend` con `online: boolean`.
- `GET /users/:id` -> perfil con `online: boolean | null`; `null` si no es amigo. No divulgar presencia a usuarios no autorizados mediante sockets.
- Socket namespace `/notifications`, ruta `/socket.io`, autenticada por cookie. Emitir hacia el usuario autorizado `presence:update` con `{userId, online}`; `notification:new` indica que debe refrescarse la lista. El frontend no depende del payload concreto de `notification:new`.
- `GET /notifications` -> array `{id,type,data,readAt,createdAt}`. Confirmar si el backend realmente devuelve array o `{items,...}`. `data.eventId`, `data.eventTitle`, `data.from` (nombre o objeto con `displayName`) son los campos usados. Si `from` es un UUID, acordad que incluya un nombre público o hacer resolución de perfil autorizada.
- `POST /notifications/:id/read` y `POST /notifications/read-all` -> éxito 2xx; la UI vuelve a consultar listado; tolera respuesta vacía (204/200 vacío).
- Tipos: FRIEND_REQUEST, FRIEND_ACCEPTED, EVENT_INVITATION, EVENT_UPDATED, EVENT_DELETED, EVENT_REMOVED, EVENT_JOINED. Para evento eliminado o expulsión se dirige a Mis eventos; para evento disponible abre detalle si `eventId` existe y se autoriza. Las solicitudes llevan a Amigos.

### M8 (contrato provisional heredado, necesita confirmación)

- `POST /auth/login` cuerpo `{emailOrUsername,password}`. Si requiere TOTP: `{requiresTwoFactor:true,challengeId}`. Si no, usuario y cookie normal. No establecer una sesión completa antes del segundo factor.
- `POST /auth/2fa/verify` cuerpo `{challengeId,code}` -> cookie autenticada y usuario; `GET /auth/me` hidrata sesión. Código exactamente seis dígitos. Challenge corto, de un uso, ligado a identidad y con límite de intentos.
- `GET /auth/2fa/status` -> `{enabled:boolean}`.
- `POST /auth/2fa/setup` -> `{secret,otpauthUrl,qrCodeDataUrl}`; secreto temporal. `POST /auth/2fa/enable` y `/disable` cuerpo `{code}` -> `{enabled}`.
- **Propuesta para OAuth 42:** callback redirige a `/login#challengeId=<identificador temporal URL-encoded>` sin cookie de sesión completa; frontend toma el fragmento, lo borra del historial y muestra segundo paso. No usar un JWT de sesión como challenge. Backend B debe acordar este mecanismo o cambiarlo por una cookie de challenge. No se modifica el callback del servidor en esta entrega.

### M9 (parámetros del informe; valores concretos propuestos)

`GET /events?q=...&category=...&from=2026-11-19&to=2026-11-22&visibility=PUBLIC&sort=date_asc&page=1&pageSize=12` -> `{items:ApiEvent[],total:number,page:number,pageSize?:number}`. El endpoint debe aplicar visibilidad y filtros en servidor, fechas inclusivas según zona acordada, `sort` = `date_asc|date_desc|title_asc` (confirmar). En calendario la carga general soporta tanto el antiguo array como páginas sucesivas; confirmar límite de pageSize y orden estable. Para Explorar, el servidor debe excluir eventos personales o devolver total adecuado; UI no los muestra. Estado provisional local sigue disponible mientras el flag esté desactivado. Usuarios: se conserva `/friends/search?q=` (sin paginación avanzada opcional).

### M11 (propuesta)

`GET /health` -> `{status:"ok",database:"ok",version:"1.0.0",uptime:3600}` (segundos). Alternativa existente `GET /health/db` -> `{status:"ok",userCount}`. UI no muestra `userCount`. No afirmar salud de WebSockets o backups basándose solo en respuesta HTTP.

### M12 (propuestas)

- `GET /events/export?format=json|csv|ics` -> archivo con `Content-Type` apropiado, solo eventos autorizados.
- `POST /events/import` -> entrada `{format:"json"|"csv"|"ics",content:"contenido del archivo"}`; salida `{imported:3,errors:[]}`. Límite del cliente 2 MB; acordar límite real de JSON con backend y reducirlo si es necesario. Validar cada evento y permisos, resolver importaciones parciales de forma explícita.
- `POST /events/bulk-delete` `{ids:["uuid"]}` -> 2xx; autorizar todos los IDs. O acordar `DELETE` con DTO.

### M13 (propuestas)

`GET /groups` -> `Group[]`; `GET /groups/:id` -> `Group`. `Group = {id,name,description,canEdit,members:ApiFriend[],events:ApiEvent[]}`. `POST /groups` y `PATCH /groups/:id` cuerpo `{name,description}` -> Group; `DELETE /groups/:id` -> 2xx. `POST /groups/:id/members` `{userId}` y `DELETE /groups/:id/members/:userId` -> 2xx. `POST /groups/:id/events` `{title,startsAt,endsAt}` -> ApiEvent; backend completa defaults o adaptar DTO. El calendario/detalle debe recibir los permisos reales de esos eventos. `canEdit` solo controla presentación, no constituye seguridad.

### M14 (propuesta)

`POST /availability/search` cuerpo `{userIds:["uuid"],from:"ISO",to:"ISO",durationMinutes:60}` -> `[{startsAt:"ISO",endsAt:"ISO"}]`. El backend solo devuelve huecos autorizados y debe incluir al usuario actual en el cruce, sin revelar títulos ni detalles de planes privados. Crear plan privado con `POST /events` y `inviteeIds`. Revisar selección de grupos, invitaciones de participantes, zonas horarias y compatibilidad con eventos de varios días del modelo original.

### M18 (propuestas)

`POST /users/me/data-request` -> 2xx, `POST /users/me/export` -> descarga JSON legible, `DELETE /users/me` cuerpo `{password,confirm:true}` -> 2xx. El frontend no accede a tablas ni borra datos de otros usuarios. Para las cuentas 42 sin contraseña hace falta un mecanismo alternativo de reautenticación (por acordar). El servidor debe invalidar cookies y enviar confirmaciones reales por email; respetar retención y copias de seguridad. La UI no afirma cumplimiento del RGPD.

### M21 (propuestas)

`GET /users/:id/block` -> `{blocked:boolean}`; `POST /users/:id/block` bloquea y `DELETE` desbloquea. Backend debe aplicar bloqueo a REST y socket. Socket /chat: cliente emite `typing:update {conversationId,typing}` y recibe `{conversationId,userId,typing}`; cliente emite `message:read {conversationId,messageId}` y recibe `{conversationId,userId,readAt}`. Persistir confirmación, autenticar y limitar frecuencia de eventos. El cliente no inventa confirmaciones de lectura. Hacen falta estados persistidos al recargar (adaptar contrato del historial), gestión de visibilidad y pruebas. Requisitos de juego no incluidos en Planly.

## Pruebas antes del merge

```sh
cd apps/frontend
pnpm install --frozen-lockfile
pnpm run build
pnpm run lint
cd ../..
docker compose up -d --build
```

- [ ] Sin sesión: landing, `/api/auth/session` 200; comprobar F12 Console y Network.
- [ ] Login, registro, OAuth 42, recarga y logout; sesiones simultáneas y cambio de usuario, sin datos residuales.
- [ ] Dos usuarios amigos en navegadores distintos: presencia online/offline incluso fuera de Amigos; perfil de no amigo oculta estado; desconexión y reconexión.
- [ ] Avisos: generar los 7 tipos, verificar contador y enlace, marcar individual/todos, recargar y confirmar persistencia. No hay polling ni `localStorage` de avisos.
- [ ] Toasts: crear, editar, borrar, apuntarse, cancelar asistencia, invitar, quitar invitado, aceptar/rechazar/eliminar amigo, actualizar perfil; simular fallos de permisos.
- [ ] 2FA: activar mediante QR, código incorrecto, código expirado, cerrar sesión, login normal y 42, desactivar, comprobar que el servidor no permite saltarse segundo factor.
- [ ] Explorar: fechas españolas válidas e inválidas, rango invertido, filtros combinados, ordenar y avanzar/retroceder páginas, cambios de datos, total correcto.
- [ ] Restantes módulos: estados reales de health, restauración validada, importación válida/ inválida, permisos de grupos, huecos privados, exportación RGPD y correos, chat bloqueado, teclados y lectores de pantalla.
- [ ] PWA: instalación y offline; reconectar; revisar que la caché no contiene información privada.
- [ ] Verificar en Chrome estable, Firefox y Edge; modo claro/oscuro, escritorio y móvil; anotar versiones y fallos en informe.

La base todavía tiene un puerto NestJS 3000 y PostgreSQL 5432 publicados en Docker; revisar exposición (backend solo interno, PostgreSQL solo local para DBeaver) con DevOps para HTTPS obligatorio. El informe del equipo advierte de permisos insuficientes en conversaciones: corregir en backend antes de exponer a usuarios reales. No hemos cambiado Nginx ni el backend en esta edición.
