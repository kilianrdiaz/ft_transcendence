import { http } from "./http";
import { eventInterval } from "../utils/dates";
import type {
  EventFormValues,
  EventItem,
  EventParticipant,
  ParticipantStatus,
  Visibility,
} from "../types";

export type ApiEvent = {
  id: string;
  ownerId: string;
  owner: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl: string | null;
  };
  title: string;
  description: string | null;
  location: string | null;
  startsAt: string;
  endsAt: string;
  allDay: boolean;
  visibility: Visibility;
  category: string;
  color: string;
  imageUrl: string | null;
  illustrationIndex?: number | null;
  owned: boolean;
  attending: boolean;
  participantStatus: ParticipantStatus | null;
  participants: EventParticipant[];
  group: { id: string; name: string } | null;
};

export type CreateEventRequest = {
  title: string;
  description: string | null;
  location: string | null;
  startsAt: string;
  endsAt: string;
  allDay: boolean;
  visibility: Visibility;
  category: string;
  color: string;
  imageUrl: string | null;
  illustrationIndex?: number | null;
  inviteeIds: string[];
};

function localDateTime(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

export function fromApiEvent(dto: ApiEvent): EventItem {
  const start = localDateTime(dto.startsAt),
    end = localDateTime(dto.endsAt);
  return {
    id: dto.id,
    ownerId: dto.ownerId,
    ownerName: dto.owner.displayName,
    title: dto.title,
    date: start.date,
    endDate: end.date,
    time: start.time,
    endTime: end.time,
    description: dto.description ?? "",
    location: dto.location ?? "",
    category: dto.category,
    color: dto.color,
    imageUrl: dto.imageUrl ?? undefined,
    illustrationIndex: dto.illustrationIndex ?? null,
    visibility: dto.visibility,
    owned: dto.owned,
    attending: dto.attending,
    participantStatus: dto.participantStatus,
    participants: dto.participants ?? [],
    group: dto.group ?? null,
  };
}

export function toEventRequest(form: EventFormValues): CreateEventRequest {
  const [start, end] = eventInterval(form);
  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime()) ||
    end <= start
  )
    throw new Error("La fecha y hora de fin deben ser posteriores al inicio.");
  return {
    title: form.title.trim(),
    description: form.description || null,
    location: form.location || null,
    startsAt: start.toISOString(),
    endsAt: end.toISOString(),
    allDay: false,
    visibility: form.visibility,
    category: form.category,
    color: form.color,
    imageUrl: form.imageUrl ?? null,
    illustrationIndex: form.illustrationIndex ?? null,
    inviteeIds: form.inviteeIds,
  };
}

const eventUrl = (id: string) => `/events/${encodeURIComponent(id)}`;

export const eventsApi = {
  list: () => http<ApiEvent[]>("/events"),
  byId: (id: string) => http<ApiEvent>(eventUrl(id)),
  create: (body: CreateEventRequest) =>
    http<ApiEvent>("/events", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<CreateEventRequest>) =>
    http<ApiEvent>(eventUrl(id), {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  remove: (id: string) =>
    http<{ deleted: boolean }>(eventUrl(id), { method: "DELETE" }),
  attend: (id: string) =>
    http<ApiEvent>(`${eventUrl(id)}/participants`, { method: "POST" }),
  decline: (id: string) =>
    http<{ declined: boolean }>(`${eventUrl(id)}/participants/decline`, {
      method: "POST",
    }),
  cancelAttendance: (id: string) =>
    http<{ cancelled: boolean }>(`${eventUrl(id)}/participants/me`, {
      method: "DELETE",
    }),
  invite: (id: string, userIds: string[]) =>
    http<ApiEvent>(`${eventUrl(id)}/invitations`, {
      method: "POST",
      body: JSON.stringify({ userIds }),
    }),
  removeParticipant: (eventId: string, userId: string) =>
    http<ApiEvent>(
      `${eventUrl(eventId)}/participants/${encodeURIComponent(userId)}`,
      { method: "DELETE" },
    ),
};
