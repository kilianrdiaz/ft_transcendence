import { http } from "./http";

export type ChatUser = {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio?: string | null;
};

export type RegisterInput = {
  email: string;
  username: string;
  displayName: string;
  password: string;
};

export type UpdateProfileInput = {
  displayName: string;
  bio: string;
  avatarUrl: string | null;
};

export type TwoFactorChallenge = {
  requiresTwoFactor: true;
  challengeId: string;
};

export type TwoFactorSetup = {
  secret: string;
  otpauthUrl: string;
  qrCodeDataUrl: string;
};

export type TwoFactorStatus = { enabled: boolean };

export type SessionResponse = {
  authenticated: boolean;
  user: ChatUser | null;
};

export const authApi = {
  session: () => http<SessionResponse>("/auth/session"),
  login: (emailOrUsername: string, password: string) =>
    http<ChatUser | TwoFactorChallenge>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ emailOrUsername, password }),
    }),
  register: (input: RegisterInput) =>
    http<ChatUser>("/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  logout: () => http<void>("/auth/logout", { method: "POST" }),
  me: () => http<ChatUser>("/auth/me"),
  updateProfile: (input: UpdateProfileInput) =>
    http<ChatUser>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  twoFactorStatus: () => http<TwoFactorStatus>("/auth/2fa/status"),
  twoFactorSetup: () =>
    http<TwoFactorSetup>("/auth/2fa/setup", { method: "POST" }),
  twoFactorEnable: (code: string) =>
    http<TwoFactorStatus>("/auth/2fa/enable", {
      method: "POST",
      body: JSON.stringify({ code }),
    }),
  twoFactorDisable: (code: string) =>
    http<TwoFactorStatus>("/auth/2fa/disable", {
      method: "POST",
      body: JSON.stringify({ code }),
    }),
  twoFactorVerify: (challengeId: string, code: string) =>
    http<ChatUser>("/auth/2fa/verify", {
      method: "POST",
      body: JSON.stringify({ challengeId, code }),
    }),
};
