import { http } from './http'
/** Backend A contract. Responses are stored in Notification table. */
export type ApiNotification = {
  id: string; type: string; data: Record<string, unknown> | null
  readAt: string | null; createdAt: string
}
export const notificationsApi = {
  list: () => http<ApiNotification[]>('/notifications'),
  read: (id: string) => http<ApiNotification>(`/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' }),
  readAll: () => http<void>('/notifications/read-all', { method: 'PATCH' }),
}
