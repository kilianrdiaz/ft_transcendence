// Fields of a user that anyone can see. Use it in every Prisma query whose
// result is sent to the client, so passwordHash, email, etc. never leak.
import type { Prisma } from '../generated/prisma/client';

export const publicUserSelect = {
  id: true,
  username: true,
  displayName: true,
  avatarUrl: true,
  bio: true,
} satisfies Prisma.UserSelect;