import { IsEmail, IsString, IsOptional, MinLength } from 'class-validator';

export class CreateUserDto 
{
  @IsEmail()
  email: string;
  
  @IsString()
  @MinLength(3)
  username: string;

  @IsString()
  displayName: string;

  @IsString()
  @MinLength(8)
  passwordHash: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
