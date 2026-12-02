// Qué pasó, sin saber nada de HTTP
export type DomainErrorKind =
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'REJECTED'
  | 'EXTERNAL_FAILURE'
  | 'EXTERNAL_TIMEOUT'
  | 'UNEXPECTED';

export abstract class DomainError extends Error {
  abstract readonly kind: DomainErrorKind;
  /** Identificador estable, en kebab-case. */
  abstract readonly code: string;
  /** Resumen del tipo de error: no cambia entre ocurrencias. */
  abstract readonly title: string;

  constructor(detail: string, options?: ErrorOptions) {
    super(detail, options);
    this.name = new.target.name;
  }
}
