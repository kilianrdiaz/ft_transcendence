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
import { randomInt } from 'node:crypto';
import { UploadsService } from '../uploads/uploads.service';
import type { FortyTwoProfile } from './strategies/forty-two.strategy';


@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly uploadsService: UploadsService,
    ) {}

    async register(dto: RegisterDto) {
        try {
            const user = await this.usersService.create({
                email: dto.email.toLowerCase(),
                username: dto.username,
                displayName: dto.displayName,
                password: dto.password // create() lo hashea con bcrypt
            });
            return this.buildSession(user);
        } catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                throw new ConflictException('Email or username already in use');
            }
            throw e;
        }
    }

    async login(dto: LoginDto) {
        const user = await this.usersService.findByEmailOrUsername(dto.emailOrUsername);
        if (!user?.passwordHash || !(await bcrypt.compare(dto.password, user.passwordHash))) {
            throw new UnauthorizedException('Invalid credentials');
        }
        return this.buildSession(user);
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
        return { authenticated: true, user: { ...this.toPublicUser(user), email: user.email } };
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
            user = await this.usersService.linkFortyTwo(existing.id, profile.fortyTwoId);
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

        const session = await this.buildSession(user);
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
}
