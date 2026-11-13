import { http } from './http'
export type ApiInvitation = { eventId: string; userId: string; status: 'INVITED' | 'ACCEPTED' | 'DECLINED' }
export const invitationsApi = {
  invite: (eventId: string, userIds: string[]) => http<ApiInvitation[]>(`/events/${encodeURIComponent(eventId)}/invitations`, { method: 'POST', body: JSON.stringify({ userIds }) }),
  mine: () => http<ApiInvitation[]>('/invitations'),
  respond: (eventId: string, status: 'ACCEPTED' | 'DECLINED') => http<ApiInvitation>(`/events/${encodeURIComponent(eventId)}/invitation/me`, { method: 'PATCH', body: JSON.stringify({ status }) }),
}
