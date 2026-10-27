import { http } from './http'
export type ApiInvitation = {eventId:string;userId:string;status:'INVITED'|'ACCEPTED'|'DECLINED'}
/** Usa EventParticipant (clave compuesta eventId/userId) del Prisma actual. */
export const invitationsApi = {
  invite:(eventId:string,userIds:string[],token:string)=>http<ApiInvitation[]>(`/events/${encodeURIComponent(eventId)}/invitations`,{method:'POST',body:JSON.stringify({userIds})},token),
  mine:(token:string)=>http<ApiInvitation[]>('/invitations',{},token),
  respond:(eventId:string,status:'ACCEPTED'|'DECLINED',token:string)=>http<ApiInvitation>(`/events/${encodeURIComponent(eventId)}/invitation/me`,{method:'PATCH',body:JSON.stringify({status})},token),
}
