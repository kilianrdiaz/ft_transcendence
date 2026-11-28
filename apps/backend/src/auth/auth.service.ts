import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Prisma, User } from '../generated/prisma/client';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { randomInt, randomUUID } from 'node:crypto';
import { UploadsService } from '../uploads/uploads.service';
import type { FortyTwoProfile } from './strategies/forty-two.strategy';
import { TwoFactorService } from './two-factor.service';

const CHALLENGE_TTL = '5m';
const CHALLENGE_TTL_MS = 5 * 60 * 1000;
const MAX_CODE_ATTEMPTS = 5;

@Injectable()
export class AuthService {
  private readonly challengeSecret = `${process.env.JWT_SECRET}:2fa`;
  private readonly failedAttempts = new Map<string, number>();
  private readonly usedChallenges = new Set<string>();

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly uploadsService: UploadsService,
    private readonly twoFactor: TwoFactorService,
  ) {}

  async register(dto: RegisterDto) {
    try {
      const user = await this.usersService.create({
        email: dto.email.toLowerCase(),
        username: dto.username,
        displayName: dto.displayName,
        password: dto.password, // create() lo hashea con bcrypt
      });
      return this.buildSession(user);
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('Email or username already in use');
      }
      throw e;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailOrUsername(
      dto.emailOrUsername,
    );
    if (
      !user?.passwordHash ||
      !(await bcrypt.compare(dto.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.startSession(user);
  }

  async me(userId: string) {
    const user = await this.usersService.findOne(userId);
    if (!user) {
      throw new UnauthorizedException();
    }
    return { ...this.toPublicUser(user), email: user.email };
  }

  async session(token?: string) {
    if (!token) return { authenticated: false, user: null };
    try {
      const { sub } = await this.jwtService.verifyAsync<{ sub: string }>(token);
      const user = await this.usersService.findOne(sub);
      if (!user) return { authenticated: false, user: null };
      return {
        authenticated: true,
        user: { ...this.toPublicUser(user), email: user.email },
      };
    } catch {
      return { authenticated: false, user: null }; // token inválido o caducado
    }
  }

  async loginWithFortyTwo(profile: FortyTwoProfile) {
    let user = await this.usersService.findByFortyTwoId(profile.fortyTwoId);
    let isNew = false;

    if (!user) {
      const existing = await this.usersService.findByEmail(profile.email);
      if (existing) {
        user = await this.usersService.linkFortyTwo(
          existing.id,
          profile.fortyTwoId,
        );
      } else {
        user = await this.usersService.createFromFortyTwo({
          fortyTwoId: profile.fortyTwoId,
          email: profile.email,
          username: await this.generateUsername(profile.login),
          displayName: profile.displayName,
          avatarUrl: null,
        });
        isNew = true;
      }
    }

    const session = await this.startSession(user);
    return { ...session, isNew };
  }

  private async generateUsername(login: string) {
    if (!(await this.usersService.isUsernameTaken(login))) {
      return login;
    }
    for (let i = 0; i < 10; i++) {
      const candidate = `${login}_${randomInt(1000, 10000)}`;
      if (!(await this.usersService.isUsernameTaken(candidate))) {
        return candidate;
      }
    }
    throw new ConflictException('Could not generate a unique username');
  }

  private async buildSession(user: User) {
    const token = await this.jwtService.signAsync({ sub: user.id });
    return { token, user: this.toPublicUser(user) };
  }

  private toPublicUser({ id, username, displayName, avatarUrl, bio }: User) {
    return { id, username, displayName, avatarUrl, bio };
  }

  private async startSession(user: User) {
    if (user.twoFactorEnabled && user.twoFactorSecret) {
      return { challengeId: await this.createChallenge(user.id) };
    }
    return this.buildSession(user);
  }

  private createChallenge(userId: string) {
    return this.jwtService.signAsync(
      { sub: userId, purpose: '2fa' },
      {
        secret: this.challengeSecret,
        expiresIn: CHALLENGE_TTL,
        jwtid: randomUUID(),
      },
    );
  }

  async verifyTwoFactor(challengeId: string, code: string) {
    const expired = new UnauthorizedException(
      'El código ha caducado o se ha usado demasiadas veces. Vuelve a iniciar sesión',
    );
    let payload: { sub: string; purpose?: string; jti?: string };
    try {
      payload = await this.jwtService.verifyAsync(challengeId, {
        secret: this.challengeSecret,
      });
    } catch {
      throw expired;
    }
    const { sub, purpose, jti } = payload;
    if (
      purpose !== '2fa' ||
      !jti ||
      this.usedChallenges.has(jti) ||
      (this.failedAttempts.get(jti) ?? 0) >= MAX_CODE_ATTEMPTS
    ) {
      throw expired;
    }

    const user = await this.usersService.findOne(sub);
    if (!user?.twoFactorEnabled || !user.twoFactorSecret) throw expired;

    if (!this.twoFactor.verify(user.twoFactorSecret, code)) {
      this.failedAttempts.set(jti, (this.failedAttempts.get(jti) ?? 0) + 1);
      this.forgetLater(jti);
      throw new UnauthorizedException('Código incorrecto');
    }

    this.failedAttempts.delete(jti);
    this.usedChallenges.add(jti);
    this.forgetLater(jti);
    return this.buildSession(user);
  }

  private forgetLater(jti: string) {
    setTimeout(() => {
      this.failedAttempts.delete(jti);
      this.usedChallenges.delete(jti);
    }, CHALLENGE_TTL_MS).unref();
  }
}
