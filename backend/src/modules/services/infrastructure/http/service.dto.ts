import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Service } from '../../domain/service';

export class CreateServiceDto {
  @ApiProperty({ example: 'Corte + Barba' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({ example: 'Corte de cabello y arreglo de barba con toalla caliente.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ example: 2500, description: 'Precio en centavos (2500 = $25.00)' })
  @IsInt()
  @Min(0)
  priceCents!: number;

  @ApiProperty({ example: 45, description: 'Duración en minutos' })
  @IsInt()
  @Min(1)
  durationMin!: number;
}

export class UpdateServiceDto extends PartialType(CreateServiceDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class ServiceResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() description!: string;
  @ApiProperty() priceCents!: number;
  @ApiProperty({ description: 'Precio formateado, ej. "$25.00"' }) price!: string;
  @ApiProperty() durationMin!: number;
  @ApiProperty() active!: boolean;

  static fromDomain(service: Service): ServiceResponseDto {
    const p = service.toPrimitives();
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      priceCents: p.priceCents,
      price: `$${(p.priceCents / 100).toFixed(2)}`,
      durationMin: p.durationMin,
      active: p.active,
    };
  }
}
