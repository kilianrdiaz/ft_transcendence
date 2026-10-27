import {http} from './http'
export type ChatUser={id:string;email:string;username:string;displayName:string;avatarUrl:string|null;bio:string|null}
export type LoginResponse={accessToken:string;user:ChatUser}
export type RegisterInput={email:string;username:string;displayName:string;password:string}
export type UpdateProfileInput={displayName:string;bio:string;avatarUrl:string|null}
export const authApi={
  login:(email:string,password:string)=>http<LoginResponse>('/auth/login',{method:'POST',body:JSON.stringify({email,password})}),
  register:(input:RegisterInput)=>http<LoginResponse>('/auth/register',{method:'POST',body:JSON.stringify(input)}),
  me:(token:string)=>http<ChatUser>('/auth/me',{},token),
  updateProfile:(input:UpdateProfileInput,token:string)=>http<ChatUser>('/users/me',{method:'PATCH',body:JSON.stringify(input)},token),
}
