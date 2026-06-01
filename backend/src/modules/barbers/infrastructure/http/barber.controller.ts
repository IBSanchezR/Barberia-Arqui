import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BarberService } from '../../application/barber.service';
import { BarberResponseDto, CreateBarberDto, UpdateBarberDto } from './barber.dto';

/** Adaptador de entrada (driving adapter): expone los casos de uso vía HTTP. */
@ApiTags('barberos')
@Controller('barbers')
export class BarberController {
  constructor(private readonly service: BarberService) {}

  @Post()
  async create(@Body() dto: CreateBarberDto): Promise<BarberResponseDto> {
    const barber = await this.service.create(dto);
    return BarberResponseDto.fromDomain(barber);
  }

  @Get()
  async list(
    @Query('onlyActive', new ParseBoolPipe({ optional: true }))
    onlyActive?: boolean,
  ): Promise<BarberResponseDto[]> {
    const barbers = await this.service.list(onlyActive ?? false);
    return barbers.map(BarberResponseDto.fromDomain);
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<BarberResponseDto> {
    return BarberResponseDto.fromDomain(await this.service.getById(id));
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateBarberDto,
  ): Promise<BarberResponseDto> {
    return BarberResponseDto.fromDomain(await this.service.update(id, dto));
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string): Promise<void> {
    await this.service.remove(id);
  }
}
