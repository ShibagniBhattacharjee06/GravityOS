import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_CONFIG } from '../config/jwt.js';
import { verifyGoogleIdToken } from '../config/google-auth.js';
import { UserRepository } from '../repositories/user.repository.js';
import {
  AuthSuccessResponse,
  AuthTokens,
  JwtAccessPayload,
  JwtRefreshPayload,
  UserProfileResponse,
  UserRecord,
} from '../types/auth.js';
import {
  GoogleAuthDTO,
  LoginUserDTO,
  RegisterUserDTO,
} from '../schemas/auth.schema.js';

export class AuthService {
  private static SALT_ROUNDS = 12;

  /** Formats database record to clean user profile DTO */
  static formatUserProfile(user: UserRecord): UserProfileResponse {
    return {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      organization: user.organization,
      role: user.role,
      createdAt: user.created_at.toISOString(),
    };
  }

  /** Signs JWT Access and Refresh Token pair */
  static generateTokens(user: UserRecord): AuthTokens {
    const accessPayload: JwtAccessPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const refreshPayload: JwtRefreshPayload = {
      userId: user.id,
    };

    const accessToken = jwt.sign(accessPayload, JWT_CONFIG.accessSecret, {
      expiresIn: 900, // 15 minutes in seconds
    });

    const refreshToken = jwt.sign(refreshPayload, JWT_CONFIG.refreshSecret, {
      expiresIn: 604800, // 7 days in seconds
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 900,
    };
  }

  /** Direct email & password registration */
  static async register(dto: RegisterUserDTO): Promise<AuthSuccessResponse> {
    const existing = await UserRepository.findByEmail(dto.email);
    if (existing) {
      const error: any = new Error('An account with this email address already exists.');
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    const newUser = await UserRepository.createUser({
      email: dto.email,
      passwordHash,
      fullName: dto.fullName,
      organization: dto.organization,
      role: dto.role,
    });

    const tokens = this.generateTokens(newUser);
    return {
      user: this.formatUserProfile(newUser),
      tokens,
    };
  }

  /** Email & password login */
  static async login(dto: LoginUserDTO): Promise<AuthSuccessResponse> {
    const user = await UserRepository.findByEmail(dto.email);
    if (!user || !user.password_hash) {
      const error: any = new Error('Invalid email or password credentials.');
      error.statusCode = 401;
      throw error;
    }

    const isMatch = await bcrypt.compare(dto.password, user.password_hash);
    if (!isMatch) {
      const error: any = new Error('Invalid email or password credentials.');
      error.statusCode = 401;
      throw error;
    }

    const tokens = this.generateTokens(user);
    return {
      user: this.formatUserProfile(user),
      tokens,
    };
  }

  /** Google OAuth Token authentication / auto-provisioning */
  static async googleAuth(dto: GoogleAuthDTO): Promise<AuthSuccessResponse> {
    const googleProfile = await verifyGoogleIdToken(dto.idToken);

    let user = await UserRepository.findByGoogleId(googleProfile.googleId);

    if (!user) {
      user = await UserRepository.findByEmail(googleProfile.email!);
      if (user) {
        await UserRepository.updateGoogleId(user.id, googleProfile.googleId);
        user.google_id = googleProfile.googleId;
      } else {
        user = await UserRepository.createUser({
          email: googleProfile.email!,
          passwordHash: null,
          fullName: googleProfile.name || 'Google User',
          organization: dto.organization,
          role: dto.role,
          googleId: googleProfile.googleId,
        });
      }
    }

    const tokens = this.generateTokens(user);
    return {
      user: this.formatUserProfile(user),
      tokens,
    };
  }

  /** Refreshes expired Access Token using valid Refresh Token */
  static async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      const payload = jwt.verify(
        refreshToken,
        JWT_CONFIG.refreshSecret
      ) as JwtRefreshPayload;

      const user = await UserRepository.findById(payload.userId);
      if (!user) {
        const error: any = new Error('User associated with refresh token no longer exists.');
        error.statusCode = 401;
        throw error;
      }

      return this.generateTokens(user);
    } catch (err: any) {
      const error: any = new Error('Invalid or expired refresh token.');
      error.statusCode = 401;
      throw error;
    }
  }

  /** Fetches current user profile */
  static async getProfile(userId: string): Promise<UserProfileResponse> {
    const user = await UserRepository.findById(userId);
    if (!user) {
      const error: any = new Error('User profile not found.');
      error.statusCode = 404;
      throw error;
    }
    return this.formatUserProfile(user);
  }
}
