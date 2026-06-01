import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { Appointment } from '../../domain/appointment';

export class ScheduleAppointmentDto {
  @ApiProperty({ example: 'Juan Pérez' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  customerName!: string;

  @ApiProperty({ example: '+57 300 123 4567' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  customerPhone!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  barberId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  serviceId!: string;

  @ApiProperty({ example: '2026-06-01T15:30:00.000Z', description: 'Fecha/hora ISO 8601' })
  @IsISO8601()
  startsAt!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class AppointmentResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() customerName!: string;
  @ApiProperty() customerPhone!: string;
  @ApiProperty() barberId!: string;
  @ApiProperty() serviceId!: string;
  @ApiProperty() startsAt!: string;
  @ApiProperty() endsAt!: string;
  @ApiProperty() status!: string;
  @ApiProperty({ nullable: true }) notes!: string | null;

  static fromDomain(appointment: Appointment): AppointmentResponseDto {
    const p = appointment.toPrimitives();
    return {
      id: p.id,
      customerName: p.customerName,
      customerPhone: p.customerPhone,
      barberId: p.barberId,
      serviceId: p.serviceId,
      startsAt: p.startsAt.toISOString(),
      endsAt: p.endsAt.toISOString(),
      status: p.status,
      notes: p.notes,
    };
  }
}
