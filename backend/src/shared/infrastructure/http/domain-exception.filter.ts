import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import {
  BusinessRuleException,
  DomainException,
  InvalidInputDomainException,
  NotFoundDomainException,
} from '../../domain/domain.exception';

/**
 * Traduce excepciones de dominio a respuestas HTTP.
 * Mantiene el dominio limpio de detalles del transporte (puerto -> adaptador).
 */
@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: DomainException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = this.resolveStatus(exception);

    this.logger.warn(`${exception.name}: ${exception.message}`);

    response.status(status).json({
      statusCode: status,
      error: exception.name,
      message: exception.message,
    });
  }

  private resolveStatus(exception: DomainException): number {
    if (exception instanceof NotFoundDomainException) {
      return HttpStatus.NOT_FOUND;
    }
    if (exception instanceof BusinessRuleException) {
      return HttpStatus.CONFLICT;
    }
    if (exception instanceof InvalidInputDomainException) {
      return HttpStatus.BAD_REQUEST;
    }
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}
