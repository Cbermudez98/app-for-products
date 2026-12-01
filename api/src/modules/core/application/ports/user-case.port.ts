export interface IUseCasePort<
  T = Record<string, any>,
  K = Record<string, any>,
> {
  execute(payload?: T, ...data: any): Promise<K>;
}
