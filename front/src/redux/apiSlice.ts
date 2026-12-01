import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ENV } from "../utils/env/env";
import type { IProduct } from "../interfaces/products.interface";
import type {
  IAcceptance,
  IEncryptionKey,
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
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetAcceptanceQuery,
  useLazyGetEncryptionKeyQuery,
} = apiSlice;
