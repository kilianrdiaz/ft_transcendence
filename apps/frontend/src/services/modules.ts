import { http } from "./http";
import type { ApiEvent, CreateEventRequest } from "./events";
export type GroupRole = "ADMIN" | "MEMBER";

export type GroupUser = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
};

export type GroupMember = {
  user: GroupUser;
  role: GroupRole;
  joinedAt: string;
};

export type GroupInput = {
  name: string;
  description: string;
  imageUrl: string | null;
};

// GET /groups: cada grupo de la lista
export type GroupSummary = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  memberCount: number;
  myRole: GroupRole;
};

// GET /groups/:id: el detalle, con los miembros
export type Group = Omit<GroupSummary, "memberCount"> & {
  members: GroupMember[];
};

export type GroupEventInput = Omit<CreateEventRequest, "visibility" | "inviteeIds">;
export type Slot = { startsAt: string; endsAt: string };
export type Format = "json" | "csv" | "ics";
const group = (id: string) => `/groups/${encodeURIComponent(id)}`;
const member = (id: string, userId: string) =>
  `${group(id)}/members/${encodeURIComponent(userId)}`;
export const modulesApi = {
  // ---------- grupos ----------
  groups: () => http<GroupSummary[]>("/groups"),
  group: (id: string) => http<Group>(group(id)),
  saveGroup: (data: GroupInput, id?: string) =>
    http<Group>(id ? group(id) : "/groups", {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify({ ...data, description: data.description || null }),
    }),
  deleteGroup: (id: string) =>
    http<{ deleted: true }>(group(id), { method: "DELETE" }),

  // ---------- miembros ----------
  addMembers: (id: string, userIds: string[]) =>
    http<Group>(`${group(id)}/members`, {
      method: "POST",
      body: JSON.stringify({ userIds }),
    }),
  removeMember: (id: string, userId: string) =>
    http<Group>(member(id, userId), { method: "DELETE" }),
  leaveGroup: (id: string) =>
    http<{ left: true }>(`${group(id)}/members/me`, { method: "DELETE" }),
  setRole: (id: string, userId: string, role: GroupRole) =>
    http<Group>(member(id, userId), {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),

  // ---------- eventos del grupo ----------
  groupEvents: (id: string) => http<ApiEvent[]>(`${group(id)}/events`),
  createGroupEvent: (id: string, body: GroupEventInput) =>
    http<ApiEvent>(`${group(id)}/events`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  slots: (
    userIds: string[],
    from: string,
    to: string,
    durationMinutes: number,
  ) =>
    http<Slot[]>("/availability/search", {
      method: "POST",
      body: JSON.stringify({ userIds, from, to, durationMinutes }),
    }),
  requestData: () => http<void>("/users/me/data-request", { method: "POST" }),
  deleteAccount: (password: string) =>
    http<void>("/users/me", {
      method: "DELETE",
      body: JSON.stringify({ password, confirm: true }),
    }),
  importEvents: async (file: File, format: Format) =>
    http<{ imported: number; errors: string[] }>("/events/import", {
      method: "POST",
      body: JSON.stringify({ format, content: await file.text() }),
    }),
  deleteEvents: (ids: string[]) =>
    http<void>("/events/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ ids }),
    }),
};
export async function download(path: string, filename: string, method = "GET") {
  const response = await fetch(
    `${import.meta.env.VITE_API_URL ?? "/api"}${path}`,
    { method, credentials: "include" },
  );
  if (!response.ok)
    throw new Error(`No se pudo descargar (${response.status})`);
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
