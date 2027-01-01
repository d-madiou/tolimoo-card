import type { PaymentConfig } from "./orders";
export type Settings = { payment: PaymentConfig | null; amount: number };
export type LinkResult = { code: string; token: string };
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
export async function request(path: string, body?: unknown) {
  const response = await fetch("/api/" + path, {
    cache: "no-store",
    ...(body === undefined
      ? {}
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
  }).catch(() => {
    throw new Error("Connexion impossible. Réessayez.");
  });
  if (!response.ok)
    throw new ApiError(
      (await response.json().catch(() => null))?.error ||
        "Service indisponible.",
      response.status,
    );
  return response;
}
export async function api<T>(path: string, body?: unknown): Promise<T> {
  return (await request(path, body)).json();
}
export const whatsapp = (phone: string, message: string) =>
  "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
