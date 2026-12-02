import type { ICard } from "../../interfaces/payment.interface";
import { tokenizeCard } from "./tokenizeCard";

describe("tokenizeCard", () => {
  const card: ICard = {
    number: "4242424242424242",
    cvc: "123",
    exp_month: "12",
    exp_year: "29",
    card_holder: "Ana Prueba",
  };

  let keys: CryptoKeyPair;
  let publicKey: string;
  let fetchSpy: jest.SpyInstance;

  const fromBase64Url = (value: string) =>
    Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (char) =>
      char.charCodeAt(0),
    );

  const sentPayload = () => {
    const [, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    return (JSON.parse(String(init.body)) as { payload: string }).payload;
  };

  beforeAll(async () => {
    keys = await crypto.subtle.generateKey(
      {
        name: "RSA-OAEP",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["encrypt", "decrypt"],
    );
    const spki = new Uint8Array(
      await crypto.subtle.exportKey("spki", keys.publicKey),
    );
    publicKey = `-----BEGIN PUBLIC KEY-----\n${btoa(String.fromCharCode(...spki))}\n-----END PUBLIC KEY-----`;
  });

  beforeEach(() => {
    fetchSpy = jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ data: { id: "tok_test_1" } }));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns the token that the gateway creates", async () => {
    const token = await tokenizeCard(card, publicKey);

    expect(token).toBe("tok_test_1");
    expect(fetchSpy).toHaveBeenCalledWith(
      "http://payments.test/v1/tokens/cards",
      expect.objectContaining({
        method: "POST",
        headers: {
          Authorization: "Bearer public-key",
          "Content-Type": "application/json",
        },
      }),
    );
  });

  it("sends the card encrypted so only the gateway can read it", async () => {
    await tokenizeCard(card, publicKey);

    const [header, encryptedKey, iv, content, tag] = sentPayload().split(".");
    const rawKey = await crypto.subtle.decrypt(
      "RSA-OAEP",
      keys.privateKey,
      fromBase64Url(encryptedKey),
    );
    const contentKey = await crypto.subtle.importKey(
      "raw",
      rawKey,
      "AES-GCM",
      false,
      ["decrypt"],
    );
    const plain = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: fromBase64Url(iv),
        additionalData: new TextEncoder().encode(header),
      },
      contentKey,
      new Uint8Array([...fromBase64Url(content), ...fromBase64Url(tag)]),
    );

    expect(JSON.parse(new TextDecoder().decode(fromBase64Url(header)))).toEqual(
      { alg: "RSA-OAEP-256", enc: "A256GCM" },
    );
    expect(JSON.parse(new TextDecoder().decode(plain))).toEqual(card);
  });

  it("fails when the gateway rejects the card", async () => {
    fetchSpy.mockResolvedValue(new Response(null, { status: 422 }));

    await expect(tokenizeCard(card, publicKey)).rejects.toThrow(
      "Card tokenization failed",
    );
  });
});
