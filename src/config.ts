import { amountText } from "./lib/orders.ts";
export const config = { priceGNF: 5000, noindex: true };
export const price = amountText(config.priceGNF);
