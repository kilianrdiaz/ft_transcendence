import { http } from './http'

export type ApiFriend = { id:string; username:string; displayName:string; avatarUrl:string|null }
export type SearchUser = ApiFriend & {friendshipStatus:'PENDING'|'ACCEPTED'|null;requestDirection:'OUTGOING'|'INCOMING'|null}
export type FriendRequest = {id:string;requesterId:string;addresseeId:string;status:'PENDING'|'ACCEPTED';createdAt:string;requester:ApiFriend;addressee:ApiFriend}
export const friendsApi = {
  list:(token:string)=>http<ApiFriend[]>('/friends',{},token),
  search:(query:string,token:string)=>http<SearchUser[]>(`/friends/search?q=${encodeURIComponent(query)}`,{},token),
  requests:(token:string)=>http<FriendRequest[]>('/friends/requests',{},token),
  request:(userId:string,token:string)=>http<FriendRequest>('/friends/requests',{method:'POST',body:JSON.stringify({userId})},token),
  respond:(requestId:string,status:'ACCEPTED'|'DECLINED',token:string)=>http<FriendRequest>(`/friends/requests/${encodeURIComponent(requestId)}`,{method:'PATCH',body:JSON.stringify({status})},token),
}
