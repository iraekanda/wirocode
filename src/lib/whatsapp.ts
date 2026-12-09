import { site } from "./site";

export function getWhatsAppUrl(context: string): string | null {
  const trimmedContext = context.trim();
  if (!trimmedContext) {
    throw new Error("Konteks pesan WhatsApp tidak boleh kosong");
  }

  const { whatsappNumber, whatsappTemplate } = site.contact;
  if (!whatsappNumber || !whatsappTemplate) {
    return null;
  }

  const message = whatsappTemplate.replaceAll("{context}", trimmedContext);
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
