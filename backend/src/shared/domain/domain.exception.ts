/**
 * Excepción base del dominio. La capa de dominio NO conoce HTTP:
 * lanza errores semánticos y la infraestructura los traduce a códigos HTTP.
 */
export abstract class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** El recurso solicitado no existe. -> 404 */
export class NotFoundDomainException extends DomainException {}

/** La operación viola una regla de negocio. -> 409 / 422 */
export class BusinessRuleException extends DomainException {}

/** Los datos de entrada no son válidos a nivel de dominio. -> 400 */
export class InvalidInputDomainException extends DomainException {}
