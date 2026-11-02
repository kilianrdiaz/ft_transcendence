import {http} from './http'
export type ApiConversation={id:string;type:'DIRECT';participants:{userId:string;displayName:string}[];lastMessage?:ApiMessage|null}
export type ApiMessage={id:string;conversationId:string;senderId:string;content:string;createdAt:string}
export type ChatContact={id:string;displayName:string;email:string}
export const conversationsApi={
  contacts:(token:string)=>http<ChatContact[]>('/conversations/contacts',{},token),
  list:(token:string)=>http<ApiConversation[]>('/conversations',{},token),
  startDirect:(otherUserId:string,token:string)=>http<ApiConversation>('/conversations/direct',{method:'POST',body:JSON.stringify({otherUserId})},token),
  messages:(conversationId:string,token:string)=>http<ApiMessage[]>(`/conversations/${encodeURIComponent(conversationId)}/messages`,{},token),
  send:(conversationId:string,content:string,token:string)=>http<ApiMessage>(`/conversations/${encodeURIComponent(conversationId)}/messages`,{method:'POST',body:JSON.stringify({content})},token),
}
