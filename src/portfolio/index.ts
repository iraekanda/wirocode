import type { AstroComponentFactory } from "astro/runtime/server/index.js";
import { portfolioDemoMetas } from "./metas";
import type { PortfolioDemo } from "./types";

const componentModules = import.meta.glob<{ default: AstroComponentFactory }>(
  "./items/*/Demo.astro",
  { eager: true },
);

export const portfolioDemos: PortfolioDemo[] = portfolioDemoMetas.map(
  (meta) => {
    const key = `./items/${meta.slug}/Demo.astro`;
    const mod = componentModules[key];
    if (!mod) {
      throw new Error(
        `Komponen Demo.astro tidak ditemukan untuk portofolio "${meta.slug}" (${key}).`,
      );
    }
    return {
      ...meta,
      Component: mod.default,
    };
  },
);

export { portfolioDemoMetas } from "./metas";
export type { PortfolioDemo, PortfolioDemoMeta, PortfolioProject } from "./types";
