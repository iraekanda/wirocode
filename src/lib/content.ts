import { getCollection } from "astro:content";

export async function getActiveServices() {
  const services = await getCollection("services");
  return services
    .filter((service) => service.data.active)
    .sort((a, b) => a.data.order - b.data.order);
}

export async function getActivePortfolio() {
  const projects = await getCollection("portfolio");
  return projects
    .filter((project) => project.data.active)
    .sort((a, b) => a.data.order - b.data.order);
}

export async function getActiveTestimonials() {
  const testimonials = await getCollection(
    "testimonials",
    (testimonial) => testimonial.data.active && testimonial.data.approved,
  );
  return testimonials.sort((a, b) => a.data.order - b.data.order);
}
