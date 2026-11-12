# Contrato propuesto frontend ↔ backend A/B

Estas rutas **NO existen aún** en el ZIP base. Este documento propone la interfaz que ya espera el frontend; backend A/B debe revisarla antes de implementarla o avisar si usa otros nombres/respuestas. Autenticación por cookie HttpOnly, API con prefijo `/api`.

## Backend A: notificaciones

**GET `/api/notifications`** (usuario autenticado):

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "type": "EVENT_INVITATION",
    "data": {"eventId": "550e8400-e29b-41d4-a716-446655440001", "title": "Cena de viernes"},
    "createdAt": "2026-11-10T12:00:00.000Z",
    "readAt": null
  }
]
```

**PATCH `/api/notifications/:id/read`** sin body: devuelve notificación actualizada con `readAt` ISO. Responder 404 a IDs inexistentes o que no son del usuario.

**PATCH `/api/notifications/read-all`** sin body: puede devolver 204 No Content.

El backend debe crear notificaciones apropiadas cuando se solicita/acepta amistad y cuando se invita/modifica/cancela un evento. También pueden generarse avisos de mensajes (opcional). Proteger con la cookie, limitar la consulta al propietario, devolver estado persistido en PostgreSQL y considerar WebSocket `notifications:new` para actualización instantánea en el futuro. La interfaz implementada utiliza recarga cada 30 segundos; no afirma recibirlas por WebSocket hasta que A incorpore ese contrato.

## Backend B: autenticación de dos factores con TOTP

**GET `/api/auth/2fa/status`** → `{"enabled": false}`; solo autenticados.

**POST `/api/auth/2fa/setup`** → configura temporalmente el secreto pero NO activa 2FA todavía:

```json
{
  "secret": "BASE32TEMPORARYKEY",
  "otpauthUrl": "otpauth://totp/Planly:usuario?secret=BASE32TEMPORARYKEY&issuer=Planly",
  "qrCodeDataUrl": "data:image/png;base64,...."
}
```

**POST `/api/auth/2fa/enable`** body `{"code":"123456"}` → `{"enabled": true}` si el TOTP es válido.

**POST `/api/auth/2fa/disable`** body `{"code":"123456"}` → `{"enabled": false}` si el código es válido.

**POST `/api/auth/login`** con contraseña correcta y 2FA habilitado: responder 202 (o 200) sin poner cookie de sesión y con:

```json
{"requiresTwoFactor": true, "challengeId": "nonce-aleatorio-de-corta-vida"}
```

**POST `/api/auth/2fa/verify`** body `{"challengeId":"nonce-aleatorio-de-corta-vida", "code":"123456"}` → respuesta pública del usuario, **y crea la cookie HttpOnly de sesión** si el desafío y TOTP son válidos. Si no, 401/403 sin sesión.

**Seguridad imprescindible**: secretos TOTP cifrados en BD; no usar localStorage para claves ni JWT; códigos válidos solo durante su ventana y con prevención de replay; límite de intentos y rate limiting; challenge aleatorio expirado y de un solo uso; recuperación/restablecimiento definidos; considerar el inicio de sesión con OAuth 42 en el mismo esquema. Exigir conexión HTTPS y cookie Secure.

Configurar `VITE_2FA_API=true` **solo después de validar** el backend B y reconstruir frontend. Los campos de esta propuesta no son necesariamente los de la implementación futura si el equipo decide otro contrato: en ese caso hay que adaptar `services/auth.ts`.

## Rutas YA presentes en el backend recibido

- `GET /api/users/:id`, `GET /api/users/:id/events`.
- `DELETE /api/friends/:friendId`, `DELETE /api/friends/requests/:id`.
- `DELETE /api/events/:id/participants/:userId`.
- `GET /api/auth/42` y su callback.
- `GET /api/friends/search?q=...`.

**Aviso:** la base del repositorio muestra participantes del chat sin `avatarUrl` en sus DTO actuales; el frontend muestra la foto de la lista de amigos como respaldo. Para mostrar avatar de interlocutores que no sean amigos, backend debe incluir `avatarUrl` en el DTO de conversaciones o permitir consultar sus perfiles.
