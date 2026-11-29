import type { Prisma } from '../generated/prisma/client';

export const publicUserSelect = {
  id: true,
  username: true,
  displayName: true,
  avatarUrl: true,
  bio: true,
} satisfies Prisma.UserSelect;
