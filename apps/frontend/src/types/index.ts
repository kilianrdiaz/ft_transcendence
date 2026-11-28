export type Theme = "light" | "dark";
export type Visibility = "PUBLIC" | "PRIVATE" | "SHARED" | "PERSONAL" | "GROUP";
export type ParticipantStatus = "INVITED" | "ACCEPTED" | "DECLINED";

export type EventParticipant = {
  eventId: string;
  userId: string;
  status: ParticipantStatus;
  user: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl: string | null;
  };
};

export type EventItem = {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  date: string;
  endDate: string;
  time: string;
  endTime: string;
  location: string;
  description: string;
  category: string;
  color: string;
  imageUrl?: string;
  illustrationIndex?: number | null;
  visibility: Visibility;
  attending: boolean;
  owned: boolean;
  participantStatus: ParticipantStatus | null;
  participants: EventParticipant[];
  group: { id: string; name: string } | null;
};

export type EventFormValues = {
  title: string;
  date: string;
  endDate: string;
  time: string;
  endTime: string;
  location: string;
  description: string;
  category: string;
  color: string;
  imageUrl?: string;
  illustrationIndex?: number | null;
  visibility: Visibility;
  inviteeIds: string[];
};
