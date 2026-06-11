export type UserRole = 'admin' | 'operator' | 'owner' | 'viewer';
export type OwnerType = 'person' | 'organization';
export type RaceStatus = 'planned' | 'completed' | 'cancelled';

export interface Owner {
  id: number;
  name: string;
  type: OwnerType;
  email?: string | null;
  phone?: string | null;
  horses?: Horse[];
}

export interface Horse {
  id: number;
  nickname: string;
  color: string;
  age: number;
  birthPlace?: string | null;
  stableLocation?: string | null;
  ownerId: number;
  owner?: Owner;
  isActive: boolean;
  deletedAt?: string | null;
}

export interface Jockey {
  id: number;
  fullName: string;
  age: number;
  isActive: boolean;
}

export interface Race {
  id: number;
  title: string;
  hippodrome: string;
  raceDate: string;
  raceTime: string;
  prizeAmount: string | number;
  status: RaceStatus;
  results?: RaceResult[];
}

export interface RaceResult {
  raceId: number;
  horseId: number;
  jockeyId: number;
  place: number;
  race: Race;
  horse: Horse;
  jockey: Jockey;
}

export interface User {
  id: number;
  username: string;
  role: UserRole;
  ownerId?: number | null;
  owner?: Owner | null;
  isActive: boolean;
}

export interface AuditLog {
  id: number;
  userId?: number | null;
  user?: Pick<User, 'id' | 'username' | 'role'> | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  details?: Record<string, unknown> | null;
  createdAt: string;
}

export interface DashboardData {
  completedRacesCount: number;
  plannedRacesCount: number;
  activeHorsesCount: number;
  activeJockeysCount: number;
  ownersCount: number;
  topHorses: Array<{ horse: Horse; prizePlacesCount: number }>;
  topJockeys: Array<{ jockey: Jockey; prizePlacesCount: number }>;
  popularHippodromes: Array<{ hippodrome: string; racesCount: number }>;
  latestResults: RaceResult[];
}
