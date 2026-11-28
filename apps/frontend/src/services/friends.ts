import { http } from "./http";

export type ApiFriend = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  online?: boolean | null;
};

export type SearchUser = ApiFriend & {
  friendshipStatus: "PENDING" | "ACCEPTED" | null;
  requestDirection: "OUTGOING" | "INCOMING" | null;
};

export type FriendRequest = {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: "PENDING" | "ACCEPTED";
  createdAt: string;
  requester: ApiFriend;
  addressee: ApiFriend;
};

export const friendsApi = {
  list: () => http<ApiFriend[]>("/friends"),
  search: (query: string) =>
    http<SearchUser[]>(`/friends/search?q=${encodeURIComponent(query)}`),
  requests: () => http<FriendRequest[]>("/friends/requests"),
  request: (userId: string) =>
    http<FriendRequest>("/friends/requests", {
      method: "POST",
      body: JSON.stringify({ userId }),
    }),
  respond: (requestId: string, status: "ACCEPTED" | "DECLINED") =>
    http<FriendRequest>(`/friends/requests/${encodeURIComponent(requestId)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  remove: (friendId: string) =>
    http<void>(`/friends/${encodeURIComponent(friendId)}`, {
      method: "DELETE",
    }),
  cancelRequest: (requestId: string) =>
    http<void>(`/friends/requests/${encodeURIComponent(requestId)}`, {
      method: "DELETE",
    }),
};
