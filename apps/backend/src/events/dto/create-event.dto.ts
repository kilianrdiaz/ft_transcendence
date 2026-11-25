import {
  IsUUID,
  IsString,
  IsOptional,
  IsDateString,
  IsBoolean,
  IsEnum,
  IsIn,
  Matches,
  MaxLength,
  IsArray,
  IsInt,
  Min,
  Max,
  IsNotEmpty,
} from 'class-validator';
import { Visibility } from '../../generated/prisma/client';

export const EVENT_CATEGORIES = [
  'Comida',
  'Deporte',
  'Música',
  'Bienestar',
  'Cultura',
  'Viajes',
  'Otros',
] as const;

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'title must not be blank' })
  @MaxLength(100)
  title: string;

  @IsString()
  @IsOptional()
  @MaxLength(3000)
  description: string;

  @IsString()
  @IsOptional()
  @MaxLength(180)
  location: string;

  @IsDateString()
  startsAt: string;

  @IsDateString()
  endsAt: string;

  @IsBoolean()
  @IsOptional()
  allDay: boolean;

  @IsEnum(Visibility)
  visibility: Visibility;

  @IsOptional()
  @IsIn(EVENT_CATEGORIES)
  category?: string;

  @IsOptional()
  @Matches(/^#[0-9a-fA-F]{6}$/)
  color?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  imageUrl?: string;

  // null = automatic; -1 = no illustration; 0..2 = explicit choice.
  @IsOptional()
  @IsInt()
  @Min(-1)
  @Max(2)
  illustrationIndex?: number | null;

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  inviteeIds?: string[];
}
