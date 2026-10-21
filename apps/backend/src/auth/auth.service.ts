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

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) {}

    async register(dto: RegisterDto) {
        try {
            const user = await this.userService.create({
                email: dto.email.toLowerCase(),
                username: dto.username,
                displayName: dto.displayName,
                passwordHash: dto.password // create() lo hashea con bcrypt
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
        if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
            throw new UnauthorizedException('Invalid credentials');
        }
        return this.buildSession(user);
    }

private async buildSession(user: User) {
  const token = await this.jwtService.signAsync({ sub: user.id });
  const { id, username, displayName, avatarUrl } = user;
  return { token, user: { id, username, displayName, avatarUrl } };
}
}
