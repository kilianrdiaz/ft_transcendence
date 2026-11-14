import { Injectable } from '@nestjs/common';
import { access, constants, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { PrismaService } from '../prisma/prisma.service';
import { UPLOADS_DIR } from '../uploads/uploads.service';

type CheckStatus = 'ok' | 'warning' | 'error';

const BACKUPS_DIR = process.env.BACKUPS_DIR ?? '/backups';
const BACKUP_INTERVAL_SECONDS = Number(process.env.BACKUP_INTERVAL_SECONDS ?? 86400);

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check() {
    const [database, storage, backups] = await Promise.all([
      this.checkDatabase(),
      this.checkStorage(),
      this.checkBackups(),
    ]);

    const status =
      database.status === 'error'
        ? 'down'
        : storage.status !== 'ok' || backups.status !== 'ok'
          ? 'degraded'
          : 'ok';

    return {
      status,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      checks: { database, storage, backups },
    };
  }

  private async checkDatabase() {
    const start = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok' as CheckStatus, latencyMs: Date.now() - start };
    } catch {
      return { status: 'error' as CheckStatus, latencyMs: null };
    }
  }

  private async checkStorage() {
    try {
      await access(UPLOADS_DIR, constants.W_OK);
      return { status: 'ok' as CheckStatus };
    } catch {
      return { status: 'error' as CheckStatus };
    }
  }

  private async checkBackups() {
    try {
      const files = (await readdir(BACKUPS_DIR))
        .filter((f) => /^planly-.*\.sql\.gz$/.test(f))
        .sort(); // el nombre lleva la fecha, así que el orden alfabético es cronológico
      if (!files.length) {
        return { status: 'error' as CheckStatus, count: 0, lastBackupAt: null };
      }
      const last = await stat(join(BACKUPS_DIR, files[files.length - 1]));
      const ageSeconds = (Date.now() - last.mtimeMs) / 1000;
      return {
        status: (ageSeconds > BACKUP_INTERVAL_SECONDS * 2 ? 'warning' : 'ok') as CheckStatus,
        count: files.length,
        lastBackupAt: last.mtime.toISOString(),
      };
    } catch {
      return { status: 'error' as CheckStatus, count: 0, lastBackupAt: null };
    }
  }
}