import { ui } from "../i18n/ui";

export type FeatureIconId =
  | "devices"
  | "target"
  | "manage"
  | "communicate"
  | "bolt"
  | "shield";

export type SectionTheme = "light" | "tint" | "warm" | "brand";

export interface AboutFeatureItem {
  icon: FeatureIconId;
  title: string;
  description: string;
}

export interface AboutStepItem {
  title: string;
  description: string;
}

export interface FooterSolutionItem {
  label: string;
  href: string;
}

export interface CustomSectionCard {
  title: string;
  description: string;
  meta?: string;
}

export interface CustomSection {
  id: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  theme: SectionTheme;
  active: boolean;
  items: CustomSectionCard[];
}

export const defaultTrustBarItems: string[] = [
  "Mobile-First",
  "SEO Optimized",
  "Fast Loading",
  "Custom UI/UX",
  "Mudah Dikelola",
];

export const defaultAboutFeatures: AboutFeatureItem[] = ui.sections.about.features.map(
  (f) => ({
    icon: f.icon as FeatureIconId,
    title: f.title,
    description: f.description,
  }),
);

export const defaultAboutSteps: AboutStepItem[] = ui.sections.about.steps.map(
  (s) => ({
    title: s.title,
    description: s.description,
  }),
);

export const defaultFooterSolutions: FooterSolutionItem[] = [
  { label: "Website Company Profile", href: "#portofolio" },
  { label: "Portal Profil Desa", href: "#portofolio" },
  { label: "Website Cafe & UMKM", href: "#portofolio" },
  { label: "Website Travel & Tour", href: "#portofolio" },
];

export const defaultSectionOrder: string[] = [
  "layanan",
  "portofolio",
  "tentang",
  "testimoni",
  "cta-banner",
];

const validFeatureIcons = new Set<FeatureIconId>([
  "devices",
  "target",
  "manage",
  "communicate",
  "bolt",
  "shield",
]);

const validThemes = new Set<SectionTheme>(["light", "tint", "warm", "brand"]);

export function safeSectionHref(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^#[a-z0-9-]+$/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

export function parseTrustBarItems(raw: string | undefined): string[] | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (!Array.isArray(parsed)) return null;
      return parsed
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean);
    } catch {
      return null;
    }
  }
  return trimmed
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseAboutFeatures(
  raw: string | undefined,
): AboutFeatureItem[] | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const out: AboutFeatureItem[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) continue;
      const obj = entry as Record<string, unknown>;
      const title = typeof obj.title === "string" ? obj.title.trim() : "";
      const description =
        typeof obj.description === "string" ? obj.description.trim() : "";
      const rawIcon = typeof obj.icon === "string" ? obj.icon.trim() : "devices";
      const icon: FeatureIconId = validFeatureIcons.has(rawIcon as FeatureIconId)
        ? (rawIcon as FeatureIconId)
        : "devices";
      if (!title || !description) continue;
      out.push({ icon, title, description });
    }
    return out;
  } catch {
    return null;
  }
}

export function parseAboutSteps(raw: string | undefined): AboutStepItem[] | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const out: AboutStepItem[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) continue;
      const obj = entry as Record<string, unknown>;
      const title = typeof obj.title === "string" ? obj.title.trim() : "";
      const description =
        typeof obj.description === "string" ? obj.description.trim() : "";
      if (!title || !description) continue;
      out.push({ title, description });
    }
    return out;
  } catch {
    return null;
  }
}

export function parseFooterSolutions(
  raw: string | undefined,
): FooterSolutionItem[] | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const out: FooterSolutionItem[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) continue;
      const obj = entry as Record<string, unknown>;
      const label = typeof obj.label === "string" ? obj.label.trim() : "";
      const href =
        typeof obj.href === "string"
          ? safeSectionHref(obj.href) ?? "#portofolio"
          : "#portofolio";
      if (!label) continue;
      out.push({ label, href });
    }
    return out;
  } catch {
    return null;
  }
}

export function parseCustomSections(raw: string | undefined): CustomSection[] {
  if (!raw || !raw.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: CustomSection[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) continue;
      const obj = entry as Record<string, unknown>;
      const id =
        typeof obj.id === "string" && /^[a-z0-9-]+$/i.test(obj.id.trim())
          ? obj.id.trim().toLowerCase()
          : "";
      const title = typeof obj.title === "string" ? obj.title.trim() : "";
      if (!id || !title) continue;
      const eyebrow = typeof obj.eyebrow === "string" ? obj.eyebrow.trim() : "";
      const description =
        typeof obj.description === "string" ? obj.description.trim() : "";
      const navLabel =
        typeof obj.navLabel === "string" ? obj.navLabel.trim() : "";
      const rawTheme = typeof obj.theme === "string" ? obj.theme.trim() : "light";
      const theme: SectionTheme = validThemes.has(rawTheme as SectionTheme)
        ? (rawTheme as SectionTheme)
        : "light";
      const active = obj.active !== false;
      const items: CustomSectionCard[] = [];
      if (Array.isArray(obj.items)) {
        for (const rawCard of obj.items) {
          if (typeof rawCard !== "object" || rawCard === null) continue;
          const cardObj = rawCard as Record<string, unknown>;
          const cTitle =
            typeof cardObj.title === "string" ? cardObj.title.trim() : "";
          const cDesc =
            typeof cardObj.description === "string"
              ? cardObj.description.trim()
              : "";
          const cMeta =
            typeof cardObj.meta === "string" ? cardObj.meta.trim() : "";
          if (!cTitle && !cDesc) continue;
          items.push({
            title: cTitle,
            description: cDesc,
            ...(cMeta ? { meta: cMeta } : {}),
          });
        }
      }
      out.push({ id, navLabel, eyebrow, title, description, theme, active, items });
    }
    return out;
  } catch {
    return [];
  }
}

export function parseSectionOrder(raw: string | undefined): string[] {
  if (!raw || !raw.trim()) return [...defaultSectionOrder];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...defaultSectionOrder];
    const cleaned = parsed
      .filter((id): id is string => typeof id === "string")
      .map((id) => id.trim())
      .filter((id) => /^[a-z0-9-]+$/i.test(id));
    const unique = Array.from(new Set(cleaned));
    for (const defId of defaultSectionOrder) {
      if (!unique.includes(defId)) unique.push(defId);
    }
    return unique;
  } catch {
    return [...defaultSectionOrder];
  }
}
