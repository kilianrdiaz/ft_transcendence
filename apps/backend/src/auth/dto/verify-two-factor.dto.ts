import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class VerifyTwoFactorDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  challengeId: string;

  @Matches(/^\d{6}$/, { message: 'El código debe tener 6 dígitos' })
  code: string;
}
