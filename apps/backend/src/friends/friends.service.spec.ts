import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { FriendsService } from './friends.service';

describe('FriendsService', () => {
  let service: FriendsService;

  // Fake PrismaService: every method is an empty jest.fn() whose
  // result each test decides with mockResolvedValue
  const prisma = {
    user: { findUnique: jest.fn() },
    friendship: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [FriendsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<FriendsService>(FriendsService);
  });

  describe('sendRequest', () => {
    it('rejects a request to yourself', async () => {
      await expect(service.sendRequest('ana', 'ana')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('rejects a request to a user that does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.sendRequest('ana', 'nobody')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('rejects a request when a relation already exists', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'pol' });
      prisma.friendship.findFirst.mockResolvedValue({ status: 'PENDING' });
      await expect(service.sendRequest('ana', 'pol')).rejects.toThrow(
        ConflictException,
      );
    });

    it('creates the request when everything is valid', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'pol' });
      prisma.friendship.findFirst.mockResolvedValue(null);
      await service.sendRequest('ana', 'pol');
      expect(prisma.friendship.create).toHaveBeenCalledWith({
        data: { requesterId: 'ana', addresseeId: 'pol' },
      });
    });
  });

  describe('acceptRequest', () => {
    it('only lets the addressee accept', async () => {
      prisma.friendship.findUnique.mockResolvedValue({
        requesterId: 'ana',
        addresseeId: 'pol',
        status: 'PENDING',
      });
      await expect(service.acceptRequest('ana', 'req1')).rejects.toThrow(
        ForbiddenException,
      );
      expect(prisma.friendship.update).not.toHaveBeenCalled();
    });

    it('does not accept a request twice', async () => {
      prisma.friendship.findUnique.mockResolvedValue({
        requesterId: 'ana',
        addresseeId: 'pol',
        status: 'ACCEPTED',
      });
      await expect(service.acceptRequest('pol', 'req1')).rejects.toThrow(
        ConflictException,
      );
    });

    it('marks the request as accepted', async () => {
      prisma.friendship.findUnique.mockResolvedValue({
        requesterId: 'ana',
        addresseeId: 'pol',
        status: 'PENDING',
      });
      await service.acceptRequest('pol', 'req1');
      expect(prisma.friendship.update).toHaveBeenCalledWith({
        where: { id: 'req1' },
        data: { status: 'ACCEPTED' },
      });
    });
  });

  describe('cancelRequest', () => {
    it('only lets the requester cancel', async () => {
      prisma.friendship.findUnique.mockResolvedValue({
        requesterId: 'ana',
        addresseeId: 'pol',
        status: 'PENDING',
      });
      await expect(service.cancelRequest('pol', 'req1')).rejects.toThrow(
        ForbiddenException,
      );
      expect(prisma.friendship.delete).not.toHaveBeenCalled();
    });
  });

  describe('getFriends', () => {
    it('returns the other person of each friendship', async () => {
      prisma.friendship.findMany.mockResolvedValue([
        { requester: { id: 'ana' }, addressee: { id: 'pol' } },
        { requester: { id: 'eva' }, addressee: { id: 'ana' } },
      ]);
      await expect(service.getFriends('ana')).resolves.toEqual([
        { id: 'pol' },
        { id: 'eva' },
      ]);
    });
  });

  describe('areFriends', () => {
    it('returns true when there is an accepted friendship', async () => {
      prisma.friendship.findFirst.mockResolvedValue({ id: 'f1' });
      await expect(service.areFriends('ana', 'pol')).resolves.toBe(true);
    });

    it('returns false when there is none', async () => {
      prisma.friendship.findFirst.mockResolvedValue(null);
      await expect(service.areFriends('ana', 'eva')).resolves.toBe(false);
    });
  });
});