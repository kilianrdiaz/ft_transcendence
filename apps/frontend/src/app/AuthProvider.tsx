import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authApi, type ChatUser, type RegisterInput, type UpdateProfileInput } from '../services/auth'
import { uploadsApi } from '../services/uploads'

// The session is an httpOnly cookie set by the backend. On load we ask /auth/me
// who we are. `token` is kept for compatibility with existing pages: it is just
// a "logged in" flag, not a real token. TODO(frontend): replace it with `user`.
type AuthContextValue = {
  token: string | null
  user: ChatUser | null
  loading: boolean
  login: (emailOrUsername: string, password: string) => Promise<void>
  register: (input: RegisterInput, avatarDataUrl?: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (changes: UpdateProfileInput) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ChatUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    authApi
      .me()
      .then((account) => { if (active) setUser(account) })
      .catch(() => { if (active) setUser(null) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const login = async (emailOrUsername: string, password: string) => {
    setUser(await authApi.login(emailOrUsername, password))
  }

  const register = async (input: RegisterInput, avatarDataUrl?: string) => {
    const account = await authApi.register(input)
    setUser(account)
    if (avatarDataUrl) {
      try {
        const url = await uploadsApi.image(avatarDataUrl)
        setUser(await authApi.updateProfile({
          displayName: account.displayName,
          bio: account.bio ?? '',
          avatarUrl: url }))
      } catch {
        // The account exists; the avatar can be uploaded again from Profile.
      }
    }
  }

  const logout = async () => {
    await authApi.logout().catch(() => {})
    setUser(null)
  }

  const updateProfile = async (changes: UpdateProfileInput) => {
    if (!user) throw new Error('Inicia sesión')
    const avatarUrl = changes.avatarUrl?.startsWith('data:')
      ? await uploadsApi.image(changes.avatarUrl)
      : changes.avatarUrl
    setUser(await authApi.updateProfile({ ...changes, avatarUrl: avatarUrl ?? null }))
  }

  const token = user ? 'cookie-session' : null

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('AuthProvider no disponible')
  return value
}