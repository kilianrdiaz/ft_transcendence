import { http } from "./http";
/** Backend A contract. Responses are stored in Notification table. */
export type ApiNotification = {
  id: string;
  type: string;
  data: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
};
export const notificationsApi = {
  list: (signal?: AbortSignal) =>
    http<ApiNotification[]>("/notifications", { signal }),
  page: (page: number, filter: string, kind: string, signal?: AbortSignal) =>
    http<ApiNotification[]>(
      `/notifications?${new URLSearchParams({ page: String(page), filter, kind })}`,
      { signal },
    ),
  unreadCount: (signal?: AbortSignal) =>
    http<{ count: number }>("/notifications/unread-count", { signal }),
  read: (id: string) =>
    http<{ read: boolean }>(`/notifications/${encodeURIComponent(id)}/read`, {
      method: "POST",
    }),
  readAll: () =>
    http<{ count: number }>("/notifications/read-all", { method: "POST" }),
};
