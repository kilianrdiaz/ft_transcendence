import { IsEmail, IsString, MinLength, MaxLength, Matches } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(3)
  @MaxLength(20)
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message: 'username can only contain letters, numbers, "_" and "-"',
  })
  username: string;

  @IsString()
  @MinLength(1)
  displayName: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}