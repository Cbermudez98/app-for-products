import type { ICard } from "../../interfaces/payment.interface";
import { ENV } from "../env/env";

const encoder = new TextEncoder();

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const importPublicKey = (pem: string) => {
  const base64 = pem.replace(/-----[^-]+-----/g, "").replace(/\s/g, "");
  const der = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return crypto.subtle.importKey(
    "spki",
    der,
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    ["encrypt"],
  );
};

// JWE compacto: RSA-OAEP-256 para la llave y A256GCM para el contenido
const encrypt = async (card: ICard, pem: string) => {
  const header = toBase64Url(
    encoder.encode(JSON.stringify({ alg: "RSA-OAEP-256", enc: "A256GCM" })),
  );
  const rawKey = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const contentKey = await crypto.subtle.importKey(
    "raw",
    rawKey,
    "AES-GCM",
    false,
    ["encrypt"],
  );
  const encryptedKey = await crypto.subtle.encrypt(
    "RSA-OAEP",
    await importPublicKey(pem),
    rawKey,
  );
  const sealed = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: encoder.encode(header) },
      contentKey,
      encoder.encode(JSON.stringify(card)),
    ),
  );

  return [
    header,
    toBase64Url(new Uint8Array(encryptedKey)),
    toBase64Url(iv),
    toBase64Url(sealed.slice(0, -16)),
    toBase64Url(sealed.slice(-16)),
  ].join(".");
};

// La tarjeta va cifrada directo a la pasarela: nunca pasa por nuestra API
export const tokenizeCard = async (
  card: ICard,
  publicKey: string,
): Promise<string> => {
  const response = await fetch(`${ENV.PAYMENT_API_URL}/tokens/cards`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${ENV.PAYMENT_PUBLIC_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ payload: await encrypt(card, publicKey) }),
  });
  if (!response.ok) throw new Error("Card tokenization failed");
  const { data } = (await response.json()) as { data: { id: string } };
  return data.id;
};
