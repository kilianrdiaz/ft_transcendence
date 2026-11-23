import { http } from "./http";
import type { ApiFriend } from "./friends";
import type { ApiEvent } from "./events";
export type Group = {
  id: string;
  name: string;
  description: string;
  canEdit: boolean;
  members: ApiFriend[];
  events: ApiEvent[];
};
export type Slot = { startsAt: string; endsAt: string };
export type Format = "json" | "csv" | "ics";
const group = (id: string) => `/groups/${encodeURIComponent(id)}`;
export const modulesApi = {
  groups: () => http<Group[]>("/groups"),
  group: (id: string) => http<Group>(group(id)),
  saveGroup: (name: string, description: string, id?: string) =>
    http<Group>(id ? group(id) : "/groups", {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify({ name, description }),
    }),
  deleteGroup: (id: string) => http<void>(group(id), { method: "DELETE" }),
  member: (id: string, userId: string, remove = false) =>
    http<void>(
      `${group(id)}/members${remove ? "/" + encodeURIComponent(userId) : ""}`,
      {
        method: remove ? "DELETE" : "POST",
        ...(remove ? {} : { body: JSON.stringify({ userId }) }),
      },
    ),
  groupEvent: (id: string, body: object) =>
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
