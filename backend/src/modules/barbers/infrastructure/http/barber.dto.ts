import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { Barber } from '../../domain/barber';

export class CreateBarberDto {
  @ApiProperty({ example: 'Carlos Ramírez' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'Fades y diseños' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  specialty!: string;

  @ApiPropertyOptional({ example: 'https://...' })
  @IsOptional()
  @IsUrl()
  photoUrl?: string;
}

export class UpdateBarberDto extends PartialType(CreateBarberDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

/** Representación de salida (presentación) de un barbero. */
export class BarberResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() specialty!: string;
  @ApiProperty({ nullable: true }) photoUrl!: string | null;
  @ApiProperty() active!: boolean;

  static fromDomain(barber: Barber): BarberResponseDto {
    const p = barber.toPrimitives();
    return {
      id: p.id,
      name: p.name,
      specialty: p.specialty,
      photoUrl: p.photoUrl,
      active: p.active,
    };
  }
}
