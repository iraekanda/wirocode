import { z } from "astro/zod";
import rawSettings from "../data/site.json";

const siteSettingsSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  url: z.url().nullable(),
  contact: z.object({
    whatsappNumber: z
      .string()
      .regex(/^628\d{8,12}$/)
      .nullable(),
    whatsappTemplate: z
      .string()
      .min(1)
      .refine((template) => template.includes("{context}"))
      .nullable(),
    email: z.email().nullable(),
  }).refine(
    ({ whatsappNumber, whatsappTemplate }) =>
      (whatsappNumber === null) === (whatsappTemplate === null),
    {
      message: "Nomor dan template WhatsApp harus diisi bersama",
      path: ["whatsappTemplate"],
    },
  ),
  social: z.record(z.string(), z.url()),
});

export const site = siteSettingsSchema.parse(rawSettings);
