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
import { ServiceCatalogService } from '../../application/service-catalog.service';
import { CreateServiceDto, ServiceResponseDto, UpdateServiceDto } from './service.dto';

@ApiTags('servicios')
@Controller('services')
export class ServiceController {
  constructor(private readonly catalog: ServiceCatalogService) {}

  @Post()
  async create(@Body() dto: CreateServiceDto): Promise<ServiceResponseDto> {
    return ServiceResponseDto.fromDomain(await this.catalog.create(dto));
  }

  @Get()
  async list(
    @Query('onlyActive', new ParseBoolPipe({ optional: true }))
    onlyActive?: boolean,
  ): Promise<ServiceResponseDto[]> {
    const services = await this.catalog.list(onlyActive ?? false);
    return services.map(ServiceResponseDto.fromDomain);
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<ServiceResponseDto> {
    return ServiceResponseDto.fromDomain(await this.catalog.getById(id));
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateServiceDto,
  ): Promise<ServiceResponseDto> {
    return ServiceResponseDto.fromDomain(await this.catalog.update(id, dto));
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string): Promise<void> {
    await this.catalog.remove(id);
  }
}
