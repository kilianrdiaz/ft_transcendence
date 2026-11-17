import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { publicUserSelect } from '../users/public-user.select';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';

@Injectable()
export class GroupsService {
  constructor(private readonly prisma: PrismaService) {}

  // ---------- permisos (se reutilizan en los pasos siguientes) ----------

  // 404 si no es miembro: así no se revela que el grupo existe
  async getMembership(groupId: string, userId: string) {
    const membership = await this.prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });
    if (!membership) throw new NotFoundException('Group not found');
    return membership;
  }

  async assertAdmin(groupId: string, userId: string) {
    const membership = await this.getMembership(groupId, userId);
    if (membership.role !== 'ADMIN') {
      throw new ForbiddenException('Only group admins can do this');
    }
    return membership;
  }

  // ---------- CRUD ----------

  async findAll(userId: string) {
    const groups = await this.prisma.group.findMany({
      where: { members: { some: { userId } } },
      include: {
        _count: { select: { members: true } },
        members: { where: { userId }, select: { role: true } },
      },
      orderBy: { name: 'asc' },
    });
    return groups.map(({ _count, members, ...group }) => ({
      ...group,
      memberCount: _count.members,
      myRole: members[0].role,
    }));
  }

  async findOne(userId: string, id: string) {
    const group = await this.prisma.group.findFirst({
      where: { id, members: { some: { userId } } },
      include: {
        members: {
          include: { user: { select: publicUserSelect } },
          orderBy: { joinedAt: 'asc' },
        },
      },
    });
    if (!group) throw new NotFoundException('Group not found');

    const { members, ...data } = group;
    return {
      ...data,
      myRole: members.find((m) => m.userId === userId)!.role,
      members: members.map(({ user, role, joinedAt }) => ({ user, role, joinedAt })),
    };
  }

  async create(userId: string, dto: CreateGroupDto) {
    const group = await this.prisma.group.create({
      data: { ...dto, members: { create: { userId, role: 'ADMIN' } } },
    });
    return this.findOne(userId, group.id);
  }

  async update(userId: string, id: string, dto: UpdateGroupDto) {
    await this.assertAdmin(id, userId);
    await this.prisma.group.update({ where: { id }, data: dto });
    return this.findOne(userId, id);
  }

  async remove(userId: string, id: string) {
    await this.assertAdmin(id, userId);
    await this.prisma.group.delete({ where: { id } });
    return { deleted: true };
  }
}