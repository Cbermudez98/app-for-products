import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ENV } from "../utils/env/env";
import type { IProduct } from "../interfaces/products.interface";
import type { IBuyer, IDeliveryDetail } from "../interfaces/delivery.interface";
import type {
  IAcceptance,
  ICreateTransaction,
  IEncryptionKey,
  IFees,
  ITransaction,
} from "../interfaces/payment.interface";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: ENV.BACKEND_API_URL,
  }),
  tagTypes: ["Product"],
  endpoints: (builder) => ({
    getProducts: builder.query<IProduct[], void>({
      query: () => "/products",
      providesTags: ["Product"],
    }),
    getProductById: builder.query<IProduct, string>({
      query: (uuid) => `/products/${uuid}`,
      providesTags: ["Product"],
    }),
    getAcceptance: builder.query<IAcceptance, void>({
      query: () => "/payments/acceptance",
      // Los tokens de aceptación vencen, no se guardan en caché
      keepUnusedDataFor: 0,
    }),
    getEncryptionKey: builder.query<IEncryptionKey, void>({
      query: () => "/payments/encryption-key",
      keepUnusedDataFor: 0,
    }),
    getFees: builder.query<IFees, void>({
      query: () => "/transactions/fees",
      keepUnusedDataFor: 0,
    }),
    createTransaction: builder.mutation<ITransaction, ICreateTransaction>({
      query: (body) => ({ url: "/transactions", method: "POST", body }),
    }),
    getTransaction: builder.query<ITransaction, string>({
      query: (uuid) => `/transactions/${encodeURIComponent(uuid)}`,
    }),
    getTransactionDelivery: builder.query<IDeliveryDetail, string>({
      query: (uuid) => `/transactions/${encodeURIComponent(uuid)}/delivery`,
    }),
    getTransactionCustomer: builder.query<IBuyer, string>({
      query: (uuid) => `/transactions/${encodeURIComponent(uuid)}/customer`,
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetAcceptanceQuery,
  useLazyGetEncryptionKeyQuery,
  useGetFeesQuery,
  useCreateTransactionMutation,
  useGetTransactionQuery,
  useGetTransactionDeliveryQuery,
  useGetTransactionCustomerQuery,
} = apiSlice;
