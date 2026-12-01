export const ENV = {
  BACKEND_API_URL: import.meta.env.VITE_BACKEND_API_URL || "",
  PAYMENT_API_URL: import.meta.env.VITE_SANDBOX_URL || "",
  PAYMENT_PUBLIC_KEY: import.meta.env.VITE_API_KEY_PUB_STAG || "",
} as const;
