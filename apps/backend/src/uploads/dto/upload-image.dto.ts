import { IsString, MaxLength } from 'class-validator';

export class UploadImageDto {
  @IsString()
  @MaxLength(3_000_000)
  dataUrl: string;
}
