import { UserRole } from '@prisma/client';

export interface AuthenticatedUser {
  id: number;
  username: string;
  role: UserRole;
  ownerId: number | null;
}
