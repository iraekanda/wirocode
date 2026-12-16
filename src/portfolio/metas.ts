import type { PortfolioDemoMeta } from "./types";

const metaModules = import.meta.glob<{ meta: PortfolioDemoMeta }>(
  "./items/*/meta.ts",
  { eager: true },
);

export const portfolioDemoMetas: PortfolioDemoMeta[] = Object.values(metaModules)
  .map((mod) => mod.meta)
  .sort((a, b) => a.order - b.order);
