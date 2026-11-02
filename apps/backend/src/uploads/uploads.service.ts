// Saves images sent as data URLs (data:image/...;base64,...) to disk and
// returns the public URL where the backend serves them.
import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const UPLOADS_DIR = join(process.cwd(), 'uploads');
export const UPLOADS_URL_PREFIX = '/api/uploads/';
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

type ImageType = { ext: string; matches: (b: Buffer) => boolean };

// We check the first bytes of the file ("magic numbers"), not what the client says it is.
const IMAGE_TYPES: ImageType[] = [
  { ext: 'jpg', matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: 'png', matches: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: 'webp', matches: (b) => b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' },
];

@Injectable()
export class UploadsService implements OnModuleInit {
  async onModuleInit() {
    await mkdir(UPLOADS_DIR, { recursive: true });
  }

  async saveImage(dataUrl: string) {
    const match = /^data:image\/[a-z]+;base64,(.+)$/.exec(dataUrl);
    if (!match) {
      throw new BadRequestException('Invalid image data');
    }
    return this.saveBuffer(Buffer.from(match[1], 'base64'));
  }

  private async saveBuffer(buffer: Buffer) {
    if (buffer.length === 0 || buffer.length > MAX_BYTES) {
      throw new BadRequestException('Image must be smaller than 2 MB');
    }
    const type = IMAGE_TYPES.find((t) => t.matches(buffer));
    if (!type) {
      throw new BadRequestException('Only JPEG, PNG or WebP images are allowed');
    }
    const filename = `${randomUUID()}.${type.ext}`;
    await writeFile(join(UPLOADS_DIR, filename), buffer);
    return { url: `${UPLOADS_URL_PREFIX}${filename}` };
  }
}