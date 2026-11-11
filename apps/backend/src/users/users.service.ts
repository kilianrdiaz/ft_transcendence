import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { publicUserSelect } from './public-user.select';
import { PresenceService } from '../presence/presence.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly presence: PresenceService,
  ) {}

  // --- Creation (used by AuthService) ---

  async create(dto: CreateUserDto) {
    const { password, ...data } = dto;
    const passwordHash = await bcrypt.hash(password, 10);
    return this.prisma.user.create({ data: { ...data, passwordHash } });
  }

  createFromFortyTwo(data: {
    fortyTwoId: number;
    email: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  }) {
    return this.prisma.user.create({ data });
  }

  // --- Public queries (safe to send to the client) ---

  findAll() {
    return this.prisma.user.findMany({ select: publicUserSelect });
  }

  async findPublicById(id: string, viewerId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: publicUserSelect,
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
  
    const friendship =
      id === viewerId
        ? null
        : await this.prisma.friendship.findFirst({
            where: {
              OR: [
                { requesterId: viewerId, addresseeId: id },
                { requesterId: id, addresseeId: viewerId },
              ],
            },
          });
  
    return {
      ...user,
      friendshipStatus: friendship?.status ?? null,
      requestDirection: friendship
        ? friendship.requesterId === viewerId ? 'OUTGOING' : 'INCOMING'
        : null,
      online: friendship?.status === 'ACCEPTED' ? this.presence.isOnline(id) : null,
    };
  }

  // --- Internal queries (return the full user, including passwordHash) ---

  findOne(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByUsername(username: string) {
    return this.prisma.user.findUnique({ where: { username } });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  }

  findByEmailOrUsername(emailOrUsername: string) {
    return emailOrUsername.includes('@')
      ? this.findByEmail(emailOrUsername)
      : this.findByUsername(emailOrUsername);
  }

  findByFortyTwoId(fortyTwoId: number) {
    return this.prisma.user.findUnique({ where: { fortyTwoId } });
  }

  async isUsernameTaken(username: string) {
    return (await this.prisma.user.count({ where: { username } })) > 0;
  }

  // --- Updates ---

  linkFortyTwo(id: string, fortyTwoId: number) {
    return this.prisma.user.update({ where: { id }, data: { fortyTwoId } });
  }

  async update(id: string, dto: UpdateUserDto) {
    try {
      return await this.prisma.user.update({
        where: { id },
        data: dto,
        select: publicUserSelect,
      });
    } catch (e) {
      this.handlePrismaError(e);
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.user.delete({ where: { id } });
    } catch (e) {
      this.handlePrismaError(e);
    }
  }

  // --- Helpers ---

  private handlePrismaError(e: unknown): never {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === 'P2002') throw new ConflictException('Username already in use');
      if (e.code === 'P2025') throw new NotFoundException('User not found');
    }
    throw e;
  }
}