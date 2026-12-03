export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly body: string = '',
  ) {
    super(message);
    this.name = 'HttpError';
  }
}
