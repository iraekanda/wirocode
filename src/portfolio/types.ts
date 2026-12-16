import type { AstroComponentFactory } from "astro/runtime/server/index.js";

export interface PortfolioDemoMeta {
  slug: string;
  brand: string;
  title: string;
  category: string;
  order: number;
  previewImage: string;
  mobileImage: string;
  demoUrl: string;
}

export interface PortfolioDemo extends PortfolioDemoMeta {
  Component: AstroComponentFactory;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string | null;
  demoUrl: string | null;
}
