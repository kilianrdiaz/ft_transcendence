import { http } from "./http";
import type { ApiEvent } from "./events";

export type PublicProfile = {
  id: string;
  displayName: string;
  username: string;
  avatarUrl: string | null;
  bio: string | null;
  online?: boolean | null;
  friendshipStatus: "PENDING" | "ACCEPTED" | null;
  requestDirection: "OUTGOING" | "INCOMING" | null;
};

export const usersApi = {
  profile: (id: string) =>
    http<PublicProfile>(`/users/${encodeURIComponent(id)}`),
  events: (id: string) =>
    http<ApiEvent[]>(`/users/${encodeURIComponent(id)}/events`),
};
