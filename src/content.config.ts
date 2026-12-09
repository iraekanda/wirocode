import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const services = defineCollection({
  loader: glob({ base: "./src/content/services", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z
      .object({
        name: z.string().min(1),
        summary: z.string().min(1),
        icon: z.string().min(1),
        image: image().optional(),
        imageAlt: z.string().optional(),
        startingPrice: z.number().int().positive().optional(),
        order: z.number().int(),
        active: z.boolean(),
        metaTitle: z.string().max(60),
        metaDescription: z.string().max(155),
      })
      .refine((service) => !service.image || Boolean(service.imageAlt), {
        message: "imageAlt wajib diisi jika image digunakan",
        path: ["imageAlt"],
      }),
});

const portfolio = defineCollection({
  loader: glob({ base: "./src/content/portfolio", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        image: image().optional(),
        imageAlt: z.string().optional(),
        description: z.string().min(1),
        demoUrl: z.url().optional(),
        category: z.string().min(1),
        order: z.number().int(),
        active: z.boolean(),
      })
      .refine((project) => !project.image || Boolean(project.imageAlt), {
        message: "imageAlt wajib diisi jika image digunakan",
        path: ["imageAlt"],
      }),
});

const testimonials = defineCollection({
  loader: glob({ base: "./src/content/testimonials", pattern: "**/*.json" }),
  schema: z.object({
    name: z.string().min(1),
    company: z.string().min(1),
    content: z.string().min(1),
    photo: z.string().optional(),
    photoAlt: z.string().optional(),
    order: z.number().int(),
    active: z.boolean(),
    approved: z.literal(true),
  }),
});

export const collections = { services, portfolio, testimonials };
