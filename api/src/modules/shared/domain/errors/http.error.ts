// No incluye la petición: sus headers pueden llevar llaves
export class HttpError extends Error {
  constructor(
    message: string,
    /** null: no hubo respuesta o no se pudo leer */
    readonly status: number | null,
    readonly body: string = '',
  ) {
    super(message);
    this.name = 'HttpError';
  }
}
