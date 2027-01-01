import type { Details } from "../templates/card";
export const operators = { orange: "Orange Money", mtn: "MTN MoMo" };
export const statuses = {
  en_attente_paiement: "En attente de paiement",
  a_verifier: "Paiement à vérifier",
  approuvee: "Paiement approuvé",
  refusee: "Paiement refusé",
};
export const auditActions: Record<string, string> = {
  ...statuses,
  correction: "Correction",
  refus_annule: "Refus annulé, paiement approuvé",
};
export type Operator = keyof typeof operators;
export type PaymentConfig = { whatsapp: string } & Record<
  Operator,
  { number: string; name: string }
>;
export type Payment = {
  operator: Operator;
  reference: string;
  submitted: number;
};
export type Order = {
  code: string;
  details: Details;
  template: string;
  amount: number;
  status: keyof typeof statuses;
  reason: string | null;
  revision: number;
  created: number;
};
export type AdminOrder = Order & {
  phone: string;
  token: string;
  payments: Payment[];
  audit: { action: string; at: number }[];
};
export type Summary = {
  orders: Pick<AdminOrder, "code" | "phone" | "status" | "created">[];
  today: number;
  month: number;
  todayRevenue: number;
  monthRevenue: number;
};
export function phoneNumber(value: string) {
  const cleaned = value.replace(/[ ().-]/g, "").replace(/^00/, "+");
  const phone = cleaned.startsWith("+")
    ? cleaned.slice(1)
    : cleaned.length === 9
      ? "224" + cleaned
      : cleaned.startsWith("224")
        ? cleaned
        : "";
  return (phone.startsWith("224") ? /^224[1-9]\d{8}$/ : /^[1-9]\d{7,14}$/).test(
    phone,
  )
    ? phone
    : "";
}
export const amountText = (value: number) =>
  value.toLocaleString("fr-FR").replace(/\s/g, "\u00a0") + "\u00a0GNF";
