import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService 
{
  constructor(private readonly prisma: PrismaService) {}	
  
  async create(createUserDto: CreateUserDto) {
	  const hashedPassword = await bcrypt.hash(createUserDto.passwordHash, 10);

    return this.prisma.user.create({ 
	    data: {
		    ...createUserDto,
	   passwordHash: hashedPassword,
	    }, 
    });
  }

  findAll() {
    return this.prisma.user.findMany();
  }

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
    return this.prisma.user.findUnique({where: { fortyTwoId } });
  }

  linkFortyTwo(id: string, fortyTwoId: number) {
    return this.prisma.user.update({ where: { id }, data: { fortyTwoId } });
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

  async isUsernameTaken(username: string) {
    return (await this.prisma.user.count({ where: { username } })) > 0;
  }

  update(id: string, updateUserDto: UpdateUserDto) {
    return this.prisma.user.update({ where: { id }, data: updateUserDto });
  }

  remove(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}
