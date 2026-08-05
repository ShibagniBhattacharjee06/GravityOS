export type UserRole = 'ADMIN' | 'ENGINEER' | 'RESEARCHER' | 'STUDENT';

export interface UserRecord {
  id: string;
  email: string;
  password_hash: string | null;
  full_name: string;
  organization: string | null;
  role: UserRole;
  google_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface UserProfileResponse {
  id: string;
  email: string;
  fullName: string;
  organization: string | null;
  role: UserRole;
  createdAt: string;
}

export interface JwtAccessPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface JwtRefreshPayload {
  userId: string;
  tokenVersion?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // in seconds
}

export interface AuthSuccessResponse {
  user: UserProfileResponse;
  tokens: AuthTokens;
}
