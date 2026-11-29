import {
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message: 'username can only contain letters, numbers, "_" and "-"',
  })
  username?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  @Matches(/\S/, { message: 'displayName must not be blank' })
  displayName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(/^(https:\/\/|\/api\/uploads\/)\S+$/, {
    message: 'avatarUrl must be an https URL or an uploaded image',
  })
  avatarUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(250)
  bio?: string | null;
}
