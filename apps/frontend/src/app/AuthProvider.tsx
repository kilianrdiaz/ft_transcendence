import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  authApi,
  type ChatUser,
  type RegisterInput,
  type UpdateProfileInput,
} from "../services/auth";
import { uploadsApi } from "../services/uploads";

type AuthContextValue = {
  user: ChatUser | null;
  loading: boolean;
  pendingChallenge: string | null;
  login: (emailOrUsername: string, password: string) => Promise<boolean>;
  verifyTwoFactor: (code: string) => Promise<void>;
  cancelTwoFactor: () => void;
  beginTwoFactor: (challengeId: string) => void;
  register: (input: RegisterInput, avatarDataUrl?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (changes: UpdateProfileInput) => Promise<void>;
};
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ChatUser | null>(null);
  const [pendingChallenge, setPendingChallenge] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authApi
      .session()
      .then((session) => {
        if (active) setUser(session.authenticated ? session.user : null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (emailOrUsername: string, password: string) => {
    const result = await authApi.login(emailOrUsername, password);
    if ("requiresTwoFactor" in result && result.requiresTwoFactor) {
      setPendingChallenge(result.challengeId);
      return false;
    }
    // Always hydrate from /me, which includes email (login does not).
    setUser(await authApi.me());
    return true;
  };
  const verifyTwoFactor = async (code: string) => {
    if (!pendingChallenge) throw new Error("No hay verificación pendiente");
    await authApi.twoFactorVerify(pendingChallenge, code);
    setUser(await authApi.me());
    setPendingChallenge(null);
  };
  const register = async (input: RegisterInput, avatarDataUrl?: string) => {
    await authApi.register(input);
    let account = await authApi.me();
    setUser(account);
    if (avatarDataUrl) {
      try {
        const url = await uploadsApi.image(avatarDataUrl);
        account = await authApi.updateProfile({
          displayName: account.displayName,
          bio: account.bio ?? "",
          avatarUrl: url,
        });
        setUser({ ...account, email: account.email ?? input.email });
      } catch {
        // User remains registered. Avatar can be retried in Profile.
      }
    }
  };
  const logout = async () => {
    await authApi.logout();
    setUser(null);
    setPendingChallenge(null);
  };
  const updateProfile = async (changes: UpdateProfileInput) => {
    if (!user) throw new Error("Inicia sesión");
    const avatarUrl = changes.avatarUrl?.startsWith("data:")
      ? await uploadsApi.image(changes.avatarUrl)
      : changes.avatarUrl;
    const updated = await authApi.updateProfile({
      ...changes,
      avatarUrl: avatarUrl ?? null,
    });
    setUser({ ...user, ...updated });
  };
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        pendingChallenge,
        login,
        verifyTwoFactor,
        beginTwoFactor: setPendingChallenge,
        cancelTwoFactor: () => setPendingChallenge(null),
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider no disponible");
  return value;
}
