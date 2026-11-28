import { Injectable } from '@nestjs/common';
import { Secret, TOTP } from 'otpauth';
import * as QRCode from 'qrcode';

@Injectable()
export class TwoFactorService {
  private totp(secret: string, label = 'user') {
    return new TOTP({
      issuer: 'Planly',
      label,
      secret: Secret.fromBase32(secret),
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
    });
  }

  generateSecret(): string {
    return new Secret({ size: 20 }).base32;
  }

  otpauthUrl(secret: string, username: string): string {
    return this.totp(secret, username).toString();
  }

  qrDataUrl(otpauthUrl: string): Promise<string> {
    return QRCode.toDataURL(otpauthUrl);
  }

  // Valid in the current 30 s period or the one before/after (clock drift)
  verify(secret: string, code: string): boolean {
    return this.totp(secret).validate({ token: code, window: 1 }) !== null;
  }
}
