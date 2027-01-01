import {
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserRoleCode } from '@prisma/client';
import type { AuthUserDto } from '@rankhub/types';
import type { LoginInput, RegisterInput } from '@rankhub/validation';
import * as argon2 from 'argon2';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { PrismaService } from '../../database/prisma.service';

export interface AuthTokenPair {
  accessToken: string;
  refreshToken: string;
  user: AuthUserDto;
}

function hashToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  private toAuthUserDto(user: {
    id: string;
    email: string;
    status: AuthUserDto['status'];
    emailVerifiedAt: Date | null;
    role: { code: UserRoleCode };
    profile: {
      fullName: string;
      displayName: string;
      avatarKey: string | null;
      showOnPublicLeaderboard: boolean;
      onboardingCompletedAt: Date | null;
    } | null;
    preferences: {
      preferredLanguage: 'EN' | 'HI';
      preferredTestLanguage: 'EN' | 'HI';
      dailyGoalMinutes: number;
      dailyGoalQuestions: number;
    } | null;
  }): AuthUserDto {
    return {
      id: user.id,
      email: user.email,
      role: user.role.code,
      status: user.status,
      emailVerified: Boolean(user.emailVerifiedAt),
      profile: {
        fullName: user.profile?.fullName ?? '',
        displayName: user.profile?.displayName ?? '',
        preferredLanguage: user.preferences?.preferredLanguage ?? 'EN',
        preferredTestLanguage: user.preferences?.preferredTestLanguage ?? 'EN',
        avatarUrl: null,
        dailyGoalMinutes: user.preferences?.dailyGoalMinutes ?? 120,
        dailyGoalQuestions: user.preferences?.dailyGoalQuestions ?? 30,
        showOnPublicLeaderboard: user.profile?.showOnPublicLeaderboard ?? true,
        onboardingCompleted: Boolean(user.profile?.onboardingCompletedAt),
      },
    };
  }

  private async issueSession(
    userId: string,
    email: string,
    role: UserRoleCode,
    meta: { userAgent?: string; ipAddress?: string },
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshTtlDays = this.config.get<number>('REFRESH_TOKEN_TTL_DAYS', 14);
    const expiresAt = new Date(Date.now() + refreshTtlDays * 24 * 60 * 60 * 1000);
    const rawRefresh = randomBytes(32).toString('hex');
    const tokenFamilyId = randomUUID();

    const session = await this.prisma.userSession.create({
      data: {
        userId,
        tokenFamilyId,
        userAgent: meta.userAgent?.slice(0, 255),
        ipAddress: meta.ipAddress?.slice(0, 64),
        expiresAt,
        refreshTokens: {
          create: {
            tokenHash: hashToken(rawRefresh),
            expiresAt,
          },
        },
      },
    });

    const accessToken = await this.jwtService.signAsync(
      { sub: userId, email, role, sid: session.id },
      {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.config.get<string>('JWT_ACCESS_TTL', '15m'),
      },
    );

    return { accessToken, refreshToken: rawRefresh };
  }

  async register(input: RegisterInput, meta: { userAgent?: string; ipAddress?: string }): Promise<AuthTokenPair> {
    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictException({
        code: 'DUPLICATE_ENTRY',
        message: 'An account with this email already exists',
      });
    }

    const studentRole = await this.prisma.role.findUnique({ where: { code: UserRoleCode.STUDENT } });
    if (!studentRole) {
      throw new Error('STUDENT role missing. Run database seed first.');
    }

    const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });
    const displayName = input.fullName.split(' ')[0]?.slice(0, 60) || input.fullName.slice(0, 60);

    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        roleId: studentRole.id,
        profile: {
          create: {
            fullName: input.fullName,
            displayName,
          },
        },
        preferences: {
          create: {
            preferredLanguage: input.preferredLanguage,
            preferredTestLanguage: input.preferredLanguage,
          },
        },
      },
      include: { role: true, profile: true, preferences: true },
    });

    await this.prisma.auditLog.create({
      data: { userId: user.id, action: 'AUTH_REGISTER', ipAddress: meta.ipAddress, userAgent: meta.userAgent },
    });

    const tokens = await this.issueSession(user.id, user.email, user.role.code, meta);
    return { ...tokens, user: this.toAuthUserDto(user) };
  }

  async login(input: LoginInput, meta: { userAgent?: string; ipAddress?: string }): Promise<AuthTokenPair> {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email },
      include: { role: true, profile: true, preferences: true },
    });

    if (!user || user.deletedAt || user.status !== 'ACTIVE') {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
      });
    }

    const ok = await argon2.verify(user.passwordHash, input.password);
    if (!ok) {
      await this.prisma.auditLog.create({
        data: { userId: user.id, action: 'AUTH_LOGIN_FAILED', ipAddress: meta.ipAddress, userAgent: meta.userAgent },
      });
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
      });
    }

    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const tokens = await this.issueSession(user.id, user.email, user.role.code, meta);
    return { ...tokens, user: this.toAuthUserDto(user) };
  }

  async refresh(rawToken: string | undefined, meta: { userAgent?: string; ipAddress?: string }): Promise<AuthTokenPair> {
    if (!rawToken) {
      throw new UnauthorizedException({ code: 'UNAUTHENTICATED', message: 'Refresh token missing' });
    }

    const tokenHash = hashToken(rawToken);
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        session: {
          include: {
            user: { include: { role: true, profile: true, preferences: true } },
          },
        },
      },
    });

    if (!existing) {
      throw new UnauthorizedException({ code: 'UNAUTHENTICATED', message: 'Invalid refresh token' });
    }

    if (existing.rotatedAt || existing.revokedAt || existing.session.revokedAt) {
      this.logger.warn(`Refresh token reuse detected for family ${existing.session.tokenFamilyId}`);
      await this.prisma.userSession.updateMany({
        where: { tokenFamilyId: existing.session.tokenFamilyId },
        data: { revokedAt: new Date() },
      });
      await this.prisma.auditLog.create({
        data: {
          userId: existing.session.userId,
          action: 'SECURITY_REFRESH_REUSE',
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
      });
      throw new UnauthorizedException({ code: 'SESSION_REVOKED', message: 'Session revoked for security' });
    }

    if (existing.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException({ code: 'TOKEN_EXPIRED', message: 'Refresh token expired' });
    }

    const nextRaw = randomBytes(32).toString('hex');
    const refreshTtlDays = this.config.get<number>('REFRESH_TOKEN_TTL_DAYS', 14);
    const nextExpires = new Date(Date.now() + refreshTtlDays * 24 * 60 * 60 * 1000);

    await this.prisma.$transaction([
      this.prisma.refreshToken.update({ where: { id: existing.id }, data: { rotatedAt: new Date() } }),
      this.prisma.refreshToken.create({
        data: { sessionId: existing.sessionId, tokenHash: hashToken(nextRaw), expiresAt: nextExpires },
      }),
      this.prisma.userSession.update({
        where: { id: existing.sessionId },
        data: { lastActiveAt: new Date(), expiresAt: nextExpires },
      }),
    ]);

    const { user } = existing.session;
    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, role: user.role.code, sid: existing.sessionId },
      {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.config.get<string>('JWT_ACCESS_TTL', '15m'),
      },
    );

    return { accessToken, refreshToken: nextRaw, user: this.toAuthUserDto(user) };
  }

  async logout(sessionId: string): Promise<void> {
    await this.prisma.userSession.updateMany({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });
  }

  async getMe(userId: string): Promise<AuthUserDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true, profile: true, preferences: true },
    });
    if (!user) {
      throw new UnauthorizedException({ code: 'UNAUTHENTICATED', message: 'User not found' });
    }
    return this.toAuthUserDto(user);
  }
}
