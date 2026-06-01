import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AppointmentService } from '../../application/appointment.service';
import { AppointmentResponseDto, ScheduleAppointmentDto } from './appointment.dto';

@ApiTags('citas')
@Controller('appointments')
export class AppointmentController {
  constructor(private readonly service: AppointmentService) {}

  @Post()
  async schedule(
    @Body() dto: ScheduleAppointmentDto,
  ): Promise<AppointmentResponseDto> {
    return AppointmentResponseDto.fromDomain(await this.service.schedule(dto));
  }

  @Get()
  async list(): Promise<AppointmentResponseDto[]> {
    const appointments = await this.service.findAll();
    return appointments.map(AppointmentResponseDto.fromDomain);
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<AppointmentResponseDto> {
    return AppointmentResponseDto.fromDomain(await this.service.getById(id));
  }

  @Patch(':id/confirm')
  async confirm(@Param('id') id: string): Promise<AppointmentResponseDto> {
    return AppointmentResponseDto.fromDomain(await this.service.confirm(id));
  }

  @Patch(':id/complete')
  async complete(@Param('id') id: string): Promise<AppointmentResponseDto> {
    return AppointmentResponseDto.fromDomain(await this.service.complete(id));
  }

  @Patch(':id/cancel')
  async cancel(@Param('id') id: string): Promise<AppointmentResponseDto> {
    return AppointmentResponseDto.fromDomain(await this.service.cancel(id));
  }
}
