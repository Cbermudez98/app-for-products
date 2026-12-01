import {
  FinalStatus,
  ICreatedTransaction,
  INewTransaction,
  ITransaction,
} from '../entity/transaction.entity';

export interface ITransactionPort {
  /** Crea la transacción PENDING. Si el uuid ya existe, devuelve la existente. */
  create(data: INewTransaction): Promise<ICreatedTransaction>;
  findById(uuid: ITransaction['uuid']): Promise<ITransaction>;
  findPending(): Promise<ITransaction[]>;
  setGatewayId(uuid: ITransaction['uuid'], gatewayId: string): Promise<void>;
  /** Aplica el resultado, la entrega y el stock una única vez. */
  finalize(
    uuid: ITransaction['uuid'],
    status: FinalStatus,
  ): Promise<ITransaction>;
}
