import { IsString, IsOptional, IsEnum, MinLength, MaxLength, Matches } from 'class-validator';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { CurrencyCode } from '@/common/enums';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Tarek' })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({ example: 'Rahman' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ enum: CurrencyCode, example: CurrencyCode.BDT })
  @IsOptional()
  @IsEnum(CurrencyCode)
  preferredCurrency?: CurrencyCode;

  // Small resized picture sent as a data URL, or an https link; empty string removes it.
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(150000)
  @Matches(/^(|https:\/\/\S+|data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+)$/)
  avatarUrl?: string;

  @ApiPropertyOptional({ example: 'bn' })
  @IsOptional()
  @IsString()
  preferredLocale?: string;
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'OldPassword123!' })
  @IsString()
  currentPassword: string;

  @ApiProperty({ example: 'NewStrongPassword456!', minLength: 6 })
  @IsString()
  @MinLength(6)
  newPassword: string;
}
