# Planly

**A social calendar to plan events with friends, organise groups and chat in real time.**
Team project (5 people) built at 42 Barcelona as the final project of the Common Core.

![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?logo=socketdotio&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

![Planly calendar](docs/screenshots/calendar.png)

## My role

I was the **Project Manager** and one of the two backend developers. I implemented:

- **OAuth 2.0 login with the 42 intra**, linking existing accounts by email
- **Groups**: admin/member roles, group events and admin succession
- **Event visibility and invitations**: per-event permissions checked on the server
- **Friends and real-time online status**
- **Health check, `/status` page and automated backups** with rotation and restore
- **HTTPS** with nginx, and demo data

Team: [Noemi](https://github.com/...) · [Cristhian](https://github.com/...) · [Genís](https://github.com/...) · [Pau](https://github.com/...)

---

*This project has been created as part of the 42 curriculum by ncampo-f, djuarez, gpico-co, pafranco, kroyo-di.*

# Planly

**Planly is a social calendar: plan events, invite your friends, organise groups and chat in real time.**

## Table of contents

- [Description](#description)
- [Instructions](#instructions)
- [Team Information](#team-information)
- [Project Management](#project-management)
- [Technical Stack](#technical-stack)
- [Database Schema](#database-schema)
- [Features List](#features-list)
- [Modules](#modules)
- [Individual Contributions](#individual-contributions)
- [Browser Compatibility](#browser-compatibility)
- [Security](#security)
- [Resources](#resources)
- [Known Limitations](#known-limitations)

---

## Description

Making plans with friends usually means juggling group chats, calendars and reminders. **Planly** puts everything in one place: each user has a personal calendar, decides who can see each event (only them, their friends, invited people, a group or everyone), and can talk about every plan in its own chat.

The goal of the project was to build a complete, multi-user web application with a frontend, a backend and a database, deployed with a single command and focused on real-time collaboration.

**Key features**

- **Social calendar** with month, week and day views, and events with category, colour, illustration or photo.
- **Visibility per event**: personal, friends, invited people, group members or public.
- **Friends**: requests, profiles, online status and shared plans.
- **Groups**: admins and members, group events that every member attends automatically.
- **Real-time chat**: direct messages and one chat per event.
- **Real-time notifications** for friend requests, invitations, event changes and group activity.
- **Explore**: search, filter, sort and paginate public and friends' events.
- **Import / export** of events (JSON, CSV, iCal) and bulk deletion.
- **Accounts**: email and password, login with 42, and two-factor authentication.
- **Health status page** and automatic backups.
- Light and dark theme, responsive on desktop and mobile.

---

## Instructions

### Prerequisites

- **Docker** and **Docker Compose** (v2).
- **make** and **openssl** (used to create the local HTTPS certificate).
- Only to run the apps outside Docker (development): **Node.js 24** (see `.nvmrc`) and **pnpm 12.9.1**.

### Configuration

The first `make` creates `.env` from `.env.example` if it does not exist. Review it before using the app:

| Variable | Description |
|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Database credentials (choose your own password) |
| `DATABASE_URL` | Only used to run Prisma from your machine (development) |
| `JWT_SECRET` | Long random string used to sign sessions (e.g. `openssl rand -hex 32`) |
| `FT_CLIENT_ID`, `FT_CLIENT_SECRET` | Credentials of a 42 API application (intra → Settings → API) |
| `FT_CALLBACK_URL` | Must match the redirect URI of the 42 application: `https://localhost:8080/api/auth/42/callback` |
| `FRONTEND_URL` | `https://localhost:8080` |
| `BACKUP_INTERVAL_SECONDS`, `BACKUP_KEEP` | Automatic backup frequency and how many to keep |

`.env` is ignored by Git and must never be committed.

### Run

```bash
make
```

This creates the self-signed certificate (`certs/`), the `.env` file and the `backups/` folder if they are missing, then builds and starts every service.

Open **https://localhost:8080**. The certificate is self-signed, so the browser shows a warning the first time: accept it to continue.

### Demo data

With the app running, fill the database with demo users, friendships, events and groups:

```bash
make seed
```

| User | Email | Password |
|---|---|---|
| Genís | `genis@test.com` | `password123` |
| Noemi | `noemi@test.com` | `password123` |
| Pau | `pau@test.com` | `password123` |
| Cristhian | `cristhian@test.com` | `password123` |
| Kilian | `kilian@test.com` | `password123` |

Everyone is friends with everyone. Groups: **Transcendence** (Kilian admin) and **Familia** (Genís and Noemi admins). Running `make seed` again resets these accounts.

### Other commands

| Command | Description |
|---|---|
| `make logs` | Follow the logs of all services |
| `make down` | Stop the containers (data is kept) |
| `make clean` | Stop and remove the built images |
| `make fclean` | Remove containers, images **and data** |
| `make re` | `fclean` + `up` |
| `make db-dump` | Manual backup (database + uploaded files) |
| `make db-restore` | Restore the latest backup, or a specific one: `make db-restore FILE=backups/<file>.tar.gz` |

---

## Team Information

| Member | Login | Role | Responsibilities |
|---|---|---|---|
| Noemi | ncampo-f | **Product Owner**, Frontend Lead | Product vision, design decisions and user experience; leads the frontend implementation |
| Kilian | kroyo-di | **Project Manager**, Developer (backend) | Meetings, progress tracking and deadlines; remaining backend modules |
| Cristhian | djuarez | **Tech Lead**, Developer | Architecture decisions and Docker structure; users, chat, notifications and import/export |
| Genís | gpico-co | Developer (frontend) | Frontend features and code debugging |
| Pau | pafranco | Developer (backend) | Two-factor authentication, browser compatibility and documentation |

---

## Project Management

- **Organisation**: the work was split by modules. Frontend modules were shared between Noemi and Genís; the general stack modules were shared among everyone. Tasks, decisions and progress were tracked in **Notion**.
- **Meetings**: regular sync meetings on **Google Meet** and in person at the campus, to review progress, unblock problems and plan the next tasks.
- **Communication**: a **WhatsApp** group for day-to-day coordination.
- **Git workflow**: one branch per feature or module, Pull Requests reviewed by another member, and an integration branch (`feature/modules`) merged into `main` for releases.

---

## Technical Stack

| Layer | Technologies | Why |
|---|---|---|
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, React Router, FullCalendar | React is a widely used framework with a large ecosystem; TypeScript catches errors early; Tailwind keeps the styling consistent and responsive; FullCalendar provides a solid calendar view |
| **Backend** | NestJS (Node.js, TypeScript) | Clear structure with modules, controllers and services, built-in validation and WebSocket support, and the same language as the frontend |
| **Database** | PostgreSQL | Reliable relational database: the data (users, friendships, events, groups, chats) is strongly related, so relations and constraints fit naturally |
| **ORM** | Prisma | Typed queries, a readable schema file and versioned migrations |
| **Real time** | Socket.IO | Chat, notifications and online status with automatic reconnection |
| **Infrastructure** | Docker Compose, nginx | The whole app starts with one command; nginx serves the frontend and handles HTTPS in front of the backend |

---

## Database Schema

```mermaid
erDiagram
    User ||--o{ Event : owns
    User ||--o{ EventParticipant : attends
    Event ||--o{ EventParticipant : has
    User ||--o{ Friendship : "sends / receives"
    User ||--o{ GroupMember : "belongs to"
    Group ||--o{ GroupMember : has
    Group ||--o{ Event : organises
    Event ||--o| Conversation : "has chat"
    Conversation ||--o{ ConversationParticipant : has
    User ||--o{ ConversationParticipant : joins
    Conversation ||--o{ Message : contains
    User ||--o{ Message : sends
    User ||--o{ Notification : receives
```

| Table | Key fields | Relations |
|---|---|---|
| **User** | `email`, `username` (unique), `displayName`, `avatarUrl`, `bio`, `passwordHash` (bcrypt), `fortyTwoId`, `twoFactorEnabled`, `twoFactorSecret` | Owns events; has friendships, group memberships, chats, messages and notifications |
| **Friendship** | `requesterId`, `addresseeId`, `status` (pending / accepted) | Two users; one row per pair |
| **Event** | `title`, `description`, `location`, `startsAt`, `endsAt`, `allDay`, `visibility`, `category`, `color`, `imageUrl`, `illustrationIndex` | Owner (User); optional Group; participants; optional chat |
| **EventParticipant** | `eventId`, `userId`, `status` (invited / accepted / declined) | Links users and events |
| **Group** | `name`, `description`, `imageUrl` | Members and events |
| **GroupMember** | `groupId`, `userId`, `role` (admin / member), `joinedAt` | Links users and groups |
| **Conversation** | `type` (direct / event), `eventId` | Participants and messages; one chat per event |
| **ConversationParticipant** | `conversationId`, `userId`, `lastReadAt` | Links users and chats; unread counter |
| **Message** | `content`, `senderId`, `createdAt` | Conversation and sender |
| **Notification** | `type`, `data` (JSON), `readAt` | Recipient user |

Deleting a user, event or group removes its dependent rows (cascade).

---

## Features List

| Feature | Description | Team members |
|---|---|---|
| Sign up / login | Email and password with hashed passwords; secure session cookie | Cristhian, Kilian |
| Login with 42 | OAuth with the 42 intra, linked to existing accounts by email | Kilian |
| Two-factor authentication | TOTP with QR code (Google Authenticator, Aegis…), for password and 42 logins | Pau |
| Profiles | Display name, avatar (upload or built-in picker), bio, public profile pages | Cristhian, Kilian, Noemi |
| Friends | Search users, send / accept / decline requests, remove friends | Kilian, Genís |
| Online status | Live indicator of connected friends | Kilian |
| Calendar | Month / week / day views; create, edit, duplicate and delete events | Noemi, Genís, Kilian |
| Event visibility | Personal, friends, invited people, group or public | Kilian |
| Invitations | Invite friends, accept or decline, attendee list | Kilian, Noemi |
| Groups | Create groups with photo, admins and members, roles, group events | Kilian |
| Real-time chat | Direct messages and event chats with history and unread counters | Cristhian |
| Notifications | Real-time notifications with filters and read / unread state | Cristhian |
| Explore | Search, filters, sorting and pagination of public and friends' events | Noemi, Genís |
| Import / export | Export events as JSON, CSV or iCal; import JSON; bulk deletion | Cristhian |
| Health and backups | `/status` page, `/api/health` endpoint, automatic and manual backups with restore | Kilian |
| Privacy Policy and Terms | Legal pages linked from the footer | Genís, Pau |
| Responsive UI and themes | Desktop and mobile layouts, light and dark theme | Noemi, Genís |
| Demo data | `make seed` with users, events and groups | Pau |

---

## Modules

| # | Module | Type | Points | Team members |
|---|---|---|---|---|
| 1 | Use a framework for frontend and backend | Major | 2 | Everyone |
| 2 | Real-time features with WebSockets | Major | 2 | Cristhian |
| 3 | User interaction (chat, profiles, friends) | Major | 2 | Cristhian, Kilian |
| 4 | Standard user management and authentication | Major | 2 | Cristhian, Kilian |
| 5 | Organisation system (groups) | Major | 2 | Kilian |
| 6 | Use an ORM | Minor | 1 | Cristhian, Kilian |
| 7 | Remote authentication with OAuth 2.0 (42) | Minor | 1 | Kilian |
| 8 | Health check, status page and automated backups | Minor | 1 | Kilian |
| 9 | Notification system | Minor | 1 | Cristhian |
| 10 | Data export and import | Minor | 1 | Cristhian |
| 11 | Two-factor authentication (2FA) | Minor | 1 | Pau |
| 12 | Advanced search (filters, sorting, pagination) | Minor | 1 | Noemi, Genís |
| 13 | Support for additional browsers | Minor | 1 | Pau |
| | **Total** | 5 Major + 8 Minor | **18** | |

**1. Frameworks (Major)** — *Why*: a structured codebase that five people can work on in parallel. *How*: React + TypeScript for the frontend and NestJS for the backend, each split into features (pages and components / modules, controllers and services).

**2. WebSockets (Major)** — *Why*: a social calendar must react instantly to other users. *How*: Socket.IO namespaces for chat and for notifications/presence; each user joins a private room, chats use one room per conversation; the client reconnects automatically and resyncs after a reconnection.

**3. User interaction (Major)** — *Why*: plans are made with other people. *How*: direct and event chats with history and unread counters, public profiles, and a full friendship system (requests, accept, decline, remove) that controls who sees which events.

**4. Standard user management (Major)** — *Why*: every feature depends on users. *How*: sign up and login with hashed passwords, editable profile (display name, avatar upload or built-in picker, bio), friends list and real-time online status.

**5. Organisation system (Major)** — *Why*: recurring plans (a team, a family, a study group) need a shared space. *How*: groups with photo and description, admin and member roles, adding friends, removing members, changing roles and leaving (the oldest member becomes admin if the last admin leaves; an empty group is deleted). Group events are visible only to members, every member attends automatically and each event has its own chat. All actions send notifications.

**6. ORM (Minor)** — *Why*: typed and safe database access. *How*: Prisma schema with relations and constraints, versioned migrations applied automatically when the backend starts.

**7. OAuth 2.0 with 42 (Minor)** — *Why*: 42 students can log in without a new password. *How*: OAuth 2.0 flow with the 42 intra; new accounts are created with a unique username, and existing accounts are linked by email.

**8. Health check, status page and backups (Minor)** — *Why*: know at a glance whether the service works and never lose data. *How*: `/api/health` checks the database, storage and backups; the `/status` page shows it; a dedicated container backs up the database and uploaded files on a schedule with rotation, and `make db-dump` / `make db-restore` cover manual backup and disaster recovery.

**9. Notifications (Minor)** — *Why*: users must know when something involves them. *How*: notifications stored in the database and pushed in real time for friend requests, invitations, event changes and group activity (added, removed, deleted, updated, role changes, new group events), with a bell, a page with filters and read / unread state.

**10. Data export and import (Minor)** — *Why*: move events to and from other calendars. *How*: export of the user's own events as JSON, CSV or iCal; import of JSON with per-event validation and error report; bulk deletion with confirmation.

**11. 2FA (Minor)** — *Why*: protect accounts beyond the password. *How*: TOTP compatible with standard authenticator apps: QR setup, activation and deactivation with a valid code, and a second login step for both password and 42 logins, using a short-lived single-use challenge with a limited number of attempts.

**12. Advanced search (Minor)** — *Why*: find plans among many events. *How*: the Explore page combines text search, category, date range and visibility filters, four sort orders and pagination.

**13. Additional browsers (Minor)** — *Why*: users do not all use Chrome. *How*: every feature was tested on Firefox and Brave in addition to Chrome; results and limitations are documented in [Browser Compatibility](#browser-compatibility).

---

## Individual Contributions

### Noemi (ncampo-f) — Product Owner, Frontend Lead

- Defined the product vision, the visual identity and the main design decisions (layout, components, light and dark themes).
- Led the frontend: calendar, Explore with advanced search, event cards and dialogs, profile UI, Privacy Policy and Terms pages.
- **Challenges**: turning many feature ideas into a clear MVP and keeping a consistent interface while several people worked on the frontend; solved with shared reusable components and common style rules.

### Cristhian (djuarez) — Tech Lead

- Designed the architecture and the Docker structure (services, network, volumes).
- Implemented users, the real-time chat, the notification system and data import/export.
- **Challenges**: keeping chat permissions and real-time updates consistent for direct and event chats; solved by centralising permission checks in the backend services and using one room per conversation.

### Genís (gpico-co) — Developer (frontend)

- Implemented frontend features (Explore, friends, responsive layouts) and worked on debugging and fixing issues across the application.
- **Challenges**: tracking down bugs that only appeared with several users at once or on specific screen sizes; solved by reproducing them with two accounts in parallel and testing at different widths.

### Pau (pafranco) — Developer (backend)

- Implemented the two-factor authentication (setup, activation, deactivation) and tested browser compatibility.
- Worked on the project documentation.
- **Challenges**: choosing the 2FA method: email codes were proposed first, but authenticator apps (TOTP with a QR code) turned out to be simpler and more secure, with no mail server needed.

### Kilian (kroyo-di) — Project Manager

- Organised meetings, tracked progress and deadlines in Notion.
- Implemented the remaining backend modules: groups (organisation system), OAuth with 42, health check, status page and backups, friends, online status, event visibility and invitations, HTTPS setup and demo data.
- **Challenges**: coordinating five schedules with a tight deadline, and integrating many parallel branches without breaking the integration branch; solved with one branch per feature, Pull Requests and regular integration tests.

---

## Browser Compatibility

| Browser | Version tested | Engine | Result |
|---|---|---|---|
| Google Chrome | 139 | Blink | ✅ All features |
| Mozilla Firefox | 140 ESR | Gecko | ✅ All features |
| Brave | 1.100 (Chromium 158) | Blink, with Shields on | ✅ All features |

Tested on the 42 Barcelona campus computers (Ubuntu): sign up and login (email and 42), 2FA, calendar, events and invitations, Explore, friends and online status, real-time chat and notifications, groups, import/export, light and dark themes, mobile layout, keyboard navigation, and a clean browser console. No functional or visual differences were found.

**Limitations**

- The self-signed certificate must be accepted manually; each browser shows its own warning.
- Safari was not tested (no macOS available).
- The mobile layout was tested with the browsers' responsive mode, not on physical devices.

---

## Security

- **HTTPS everywhere**: nginx terminates TLS (1.2/1.3), redirects HTTP to HTTPS and proxies the API and WebSockets (WSS); the backend and the database are not exposed outside Docker (the database port is bound to `127.0.0.1` for local development only).
- **Passwords** hashed with bcrypt (salted).
- **Sessions** in an `httpOnly`, `secure`, `sameSite` cookie (not readable by JavaScript).
- **Validation** of every input in the frontend and in the backend (DTOs with whitelisting); database access only through Prisma (no raw SQL).
- **Uploads** limited in size and checked by file content, not only by extension.
- **Permissions** checked on the server for every action (event visibility, group roles, chat membership); resources the user cannot access answer *not found*.
- **2FA** with single-use, short-lived challenges and limited attempts.
- **Secrets** only in `.env`, which is ignored by Git.

---

## Resources

**Documentation**

- [React](https://react.dev/) · [TypeScript](https://www.typescriptlang.org/docs/) · [Vite](https://vite.dev/) · [Tailwind CSS](https://tailwindcss.com/docs) · [React Router](https://reactrouter.com/)
- [FullCalendar](https://fullcalendar.io/docs)
- [NestJS](https://docs.nestjs.com/) · [Prisma](https://www.prisma.io/docs) · [PostgreSQL](https://www.postgresql.org/docs/)
- [Socket.IO](https://socket.io/docs/v4/)
- [Docker Compose](https://docs.docker.com/compose/) · [nginx](https://nginx.org/en/docs/)
- [42 API](https://api.intra.42.fr/apidoc) · [OAuth 2.0 (RFC 6749)](https://datatracker.ietf.org/doc/html/rfc6749)
- [TOTP (RFC 6238)](https://datatracker.ietf.org/doc/html/rfc6238)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) (authentication, session management, input validation)
- [MDN Web Docs](https://developer.mozilla.org/)

**Use of AI**

AI assistants were used as a support tool, always reviewed and tested by the team:

- **Implementation questions**: understanding how to approach a feature or use a library (NestJS, Prisma, Socket.IO, FullCalendar).
- **Build and compilation errors**: interpreting TypeScript, Docker and Prisma errors.
- **Debugging**: finding the cause of bugs and reviewing fixes.
- **Graphic assets**: basic icons and illustrations.

Architecture, product and design decisions, and the integration of every part, were made by the team.

---

## Known Limitations

- The HTTPS certificate is self-signed (local deployment), so browsers show a warning the first time.
- Login with 42 requires valid credentials of a 42 API application in `.env`.
- The interface is in Spanish only.
