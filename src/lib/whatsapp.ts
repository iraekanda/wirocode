import { site } from "./site";

const GENERAL_CONSULTATION_MESSAGE =
  "Halo Wirocode, saya ingin konsultasi mengenai pembuatan website atau solusi digital untuk kebutuhan saya.";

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

export function getGeneralConsultationWhatsAppUrl(): string | null {
  const number = site.contact.whatsappNumber;
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(
    GENERAL_CONSULTATION_MESSAGE,
  )}`;
}
