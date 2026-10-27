import {http} from './http'
import {plusOneHour} from '../utils/dates'
import type {EventFormValues,EventItem,EventParticipant,ParticipantStatus,Visibility} from '../types'
export type ApiEvent={
  id:string;ownerId:string;owner:{id:string;displayName:string;username:string;avatarUrl:string|null};
  title:string;description:string|null;location:string|null;
  startsAt:string;endsAt:string;allDay:boolean;visibility:Visibility;
  category:string;color:string;imageUrl:string|null;
  owned:boolean;attending:boolean;participantStatus:ParticipantStatus|null;participants:EventParticipant[];
}
export type CreateEventRequest={
  title:string;description:string|null;location:string|null;startsAt:string;endsAt:string;
  allDay:boolean;visibility:Visibility;category:string;color:string;imageUrl:string|null;inviteeIds:string[];
}
function localDateTime(iso:string):{date:string;time:string}{
 const d=new Date(iso)
 const pad=(n:number)=>String(n).padStart(2,'0')
 return {date:`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,time:`${pad(d.getHours())}:${pad(d.getMinutes())}`}
}
export function fromApiEvent(dto:ApiEvent):EventItem{
 const start=localDateTime(dto.startsAt),end=localDateTime(dto.endsAt)
 return {id:dto.id,ownerId:dto.ownerId,ownerName:dto.owner.displayName,title:dto.title,
   date:start.date,time:start.time,endTime:end.time,description:dto.description??'',location:dto.location??'',
   category:dto.category,color:dto.color,imageUrl:dto.imageUrl??undefined,visibility:dto.visibility,
   owned:dto.owned,attending:dto.attending,participantStatus:dto.participantStatus,participants:dto.participants}
}
export function toEventRequest(form:EventFormValues):CreateEventRequest{
 return {title:form.title.trim(),description:form.description||null,location:form.location||null,
  startsAt:new Date(`${form.date}T${form.time}:00`).toISOString(),
  endsAt:new Date(`${form.date}T${form.endTime||plusOneHour(form.time)}:00`).toISOString(),
  allDay:false,visibility:form.visibility,category:form.category,color:form.color,
  imageUrl:form.imageUrl??null,inviteeIds:form.inviteeIds}
}
export const eventsApi={
  list:(token:string)=>http<ApiEvent[]>('/events',{},token),
  byId:(id:string,token:string)=>http<ApiEvent>(`/events/${encodeURIComponent(id)}`,{},token),
  create:(body:CreateEventRequest,token:string)=>http<ApiEvent>('/events',{method:'POST',body:JSON.stringify(body)},token),
  update:(id:string,body:Partial<CreateEventRequest>,token:string)=>http<ApiEvent>(`/events/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify(body)},token),
  remove:(id:string,token:string)=>http<{deleted:boolean}>(`/events/${encodeURIComponent(id)}`,{method:'DELETE'},token),
  attend:(id:string,token:string)=>http<ApiEvent>(`/events/${encodeURIComponent(id)}/participants`,{method:'POST'},token),
  decline:(id:string,token:string)=>http<{declined:boolean}>(`/events/${encodeURIComponent(id)}/participants/decline`,{method:'POST'},token),
  cancelAttendance:(id:string,token:string)=>http<{cancelled:boolean}>(`/events/${encodeURIComponent(id)}/participants/me`,{method:'DELETE'},token),
  invite:(id:string,userIds:string[],token:string)=>http<ApiEvent>(`/events/${encodeURIComponent(id)}/invitations`,{method:'POST',body:JSON.stringify({userIds})},token),
}
