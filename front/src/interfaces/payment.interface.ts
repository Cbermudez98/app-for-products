export interface IContract {
  token: string;
  url: string;
}

export interface IAcceptance {
  terms: IContract;
  personalData: IContract;
}

export interface IEncryptionKey {
  publicKey: string;
}

export interface ICard {
  number: string;
  cvc: string;
  exp_month: string;
  exp_year: string;
  card_holder: string;
}
