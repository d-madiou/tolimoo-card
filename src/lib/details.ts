import type { Details } from "../templates/card";
type Field = {
  key: keyof Details;
  label: string;
  limit?: number;
  type?: "date" | "time";
  optional?: boolean;
};
export const fields: Field[] = [
  { key: "bride", label: "Prénom(s) de la mariée", limit: 40 },
  { key: "groom", label: "Prénom(s) du marié", limit: 40 },
  { key: "date", label: "Date", type: "date" },
  { key: "time", label: "Heure", type: "time" },
  { key: "venue", label: "Lieu", limit: 60 },
  { key: "city", label: "Ville ou quartier", limit: 40 },
  { key: "families", label: "Familles", limit: 80, optional: true },
  { key: "message", label: "Petit message", limit: 100, optional: true },
];
export const formTitles = ["Les mariés et la date", "Le lieu et le message"];
export function pageFields(page?: 1 | 2) {
  if (!page) return fields;
  return fields.filter(
    (field) =>
      ["bride", "groom", "date", "time"].includes(field.key) === (page === 1),
  );
}
export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function validate(field: Field, value: string, allowPast = false) {
  if (!field.optional && !value.trim()) return "Ce champ est obligatoire.";
  if (field.limit && value.length > field.limit)
    return `Maximum ${field.limit} caractères.`;
  if (field.key === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return "Indiquez une date avec une année à quatre chiffres.";
  if (field.key === "date" && !allowPast && value < today())
    return "Choisissez aujourd’hui ou une date à venir.";
  return "";
}
export function valid(data: Details, page?: 1 | 2) {
  return pageFields(page).every((field) => !validate(field, data[field.key]));
}

const frenchDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full" });
export function formatDate(date: string) {
  return frenchDate.format(new Date(date + "T12:00:00"));
}
export function formatTime(time: string) {
  return time.slice(0, 5).replace(":", "h");
}
