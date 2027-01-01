export const config = {
  // International digits only, including country code. Leave empty to hide WhatsApp.
  whatsapp: "",
  priceGNF: 5000,
};

export const price =
  new Intl.NumberFormat("fr-FR")
    .format(config.priceGNF)
    .replace(/\s/g, "\u00a0") + "\u00a0GNF";
export const contact = /^\d{8,15}$/.test(config.whatsapp)
  ? "https://wa.me/" + config.whatsapp
  : null;
