import { IHttpRequest } from '../entity/http.entity';

export interface IHttpPort {
  /** Lanza HttpError si la petición falla. */
  request<T = void>(request: IHttpRequest): Promise<T>;
}
