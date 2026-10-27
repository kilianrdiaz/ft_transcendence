import { http } from './http'

export type ChatUser = {
  id: string
  email: string
  username: string
  displayName: string
  avatarUrl: string | null
  bio?: string | null
}
export type RegisterInput = { email: string; username: string; displayName: string; password: string }
export type UpdateProfileInput = { displayName: string; bio: string; avatarUrl: string | null }

export const authApi = {
  login: (emailOrUsername: string, password: string) =>
    http<ChatUser>('/auth/login', { method: 'POST', body: JSON.stringify({ emailOrUsername, password }) }),
  register: (input: RegisterInput) =>
    http<ChatUser>('/auth/register', { method: 'POST', body: JSON.stringify(input) }),
  logout: () => http<void>('/auth/logout', { method: 'POST' }),
  me: () => http<ChatUser>('/auth/me'),
  // The backend has no "bio" yet: send only the fields it accepts.
  updateProfile: (input: UpdateProfileInput) =>
    http<ChatUser>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify({ displayName: input.displayName, avatarUrl: input.avatarUrl }),
    }),
}