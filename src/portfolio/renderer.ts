import type { PortfolioProject } from "./types";

function safeHttpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function safeAssetUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  return safeHttpUrl(trimmed);
}

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text = "",
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/** Menormalkan path lama `/portfolio/<slug>.webp` ke `/portfolio/<slug>/preview.webp`. */
export function normalizePortfolioImage(imageUrl: string | null): string | null {
  if (!imageUrl) return null;
  const asset = safeAssetUrl(imageUrl);
  if (!asset) return null;
  const legacyMatch = /^\/portfolio\/([a-z0-9-]+)\.(webp|png|jpe?g)$/i.exec(asset);
  if (legacyMatch) {
    return `/portfolio/${legacyMatch[1]}/preview.${legacyMatch[2]}`;
  }
  return asset;
}

function deriveMobileImage(imageUrl: string): string | null {
  const folderMatch = /^(\/portfolio\/[^/]+\/)preview(\.(?:webp|png|jpe?g))$/i.exec(
    imageUrl,
  );
  if (folderMatch) {
    return `${folderMatch[1]}preview-mobile${folderMatch[2]}`;
  }
  if (/^\/portfolio\/[^/]+\.(?:webp|png|jpe?g)$/i.test(imageUrl)) {
    return imageUrl.replace(/(\.(?:webp|png|jpe?g))$/i, "-mobile$1");
  }
  return null;
}

function deriveDomainLabel(project: PortfolioProject, brand: string): string {
  if (project.demoUrl) {
    if (project.demoUrl.startsWith("/demo/")) {
      const slug = project.demoUrl.replace(/^\/demo\/|\/$/g, "");
      if (slug) return `${slug}.wirocode.id`;
    } else {
      try {
        return new URL(project.demoUrl).hostname;
      } catch {
        // fallback below
      }
    }
  }
  return `${brand.toLowerCase().replace(/[^a-z0-9]+/g, "")}.id`;
}

function createArchitecturalFallback(brand: string, category: string): HTMLElement {
  const wrap = h(
    "div",
    "flex size-full flex-col justify-between bg-gradient-to-br from-brand-dark via-[#1b316b] to-brand p-4 text-canvas",
  );
  const top = h("div", "flex items-center justify-between");
  top.append(
    h(
      "span",
      "rounded-md border border-canvas/15 bg-canvas/10 px-2 py-0.5 text-[10px] font-semibold text-accent",
      category,
    ),
    h("span", "size-2 rounded-full bg-emerald-400"),
  );
  const mid = h("div", "my-auto space-y-2");
  mid.append(
    h("p", "text-sm font-bold tracking-tight text-canvas", brand),
    h("div", "h-1.5 w-2/3 rounded-full bg-canvas/20"),
    h("div", "h-1.5 w-1/2 rounded-full bg-canvas/15"),
  );
  const bottom = h("div", "grid grid-cols-3 gap-2 border-t border-canvas/10 pt-3");
  bottom.append(
    h("div", "h-6 rounded bg-canvas/10"),
    h("div", "h-6 rounded bg-accent/20"),
    h("div", "h-6 rounded bg-canvas/10"),
  );
  wrap.append(top, mid, bottom);
  return wrap;
}

function categoryPillClass(category: string): string {
  const normalized = category.toLowerCase();
  if (normalized.includes("company")) return "border-amber-200/80 bg-amber-50 text-amber-800";
  if (normalized.includes("desa")) return "border-emerald-200/80 bg-emerald-50 text-emerald-800";
  if (normalized.includes("cafe") || normalized.includes("f&b")) {
    return "border-orange-200/80 bg-orange-50 text-orange-800";
  }
  if (normalized.includes("travel")) return "border-teal-200/80 bg-teal-50 text-teal-800";
  return "border-sky-200/80 bg-sky-50 text-brand";
}

function createProjectCard(
  project: PortfolioProject,
  viewLabel: string,
  whatsappNumber?: string,
): HTMLElement {
  const [brandRaw, ...rest] = project.title.split(" — ");
  const brand = brandRaw || project.title;
  const subtitle = rest.join(" — ");

  const internal = project.demoUrl?.startsWith("/") && !project.demoUrl.startsWith("//");
  const demo = internal ? project.demoUrl : project.demoUrl ? safeHttpUrl(project.demoUrl) : null;
  const imageUrl = normalizePortfolioImage(project.imageUrl);

  const card = h(
    "article",
    "project-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-canvas shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-14px_rgba(15,23,42,0.1)] transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/35 hover:shadow-[0_24px_48px_-16px_rgba(23,37,84,0.18)]",
  );
  card.dataset.category = project.category;

  // Color Isolation Stage
  const stage = h(
    "div",
    "portfolio-stage-pattern relative border-b border-line/80 p-3.5 pb-5 sm:p-5 sm:pb-6",
  );

  const stageMeta = h("div", "mb-2.5 flex items-center justify-between gap-2 sm:mb-3");
  const liveBadge = h(
    "span",
    "inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas/95 px-2.5 py-1 text-[11px] font-semibold text-brand-dark shadow-xs",
  );
  liveBadge.append(
    h("span", "size-1.5 rounded-full bg-emerald-500"),
    document.createTextNode(demo ? "Live Demo" : "Showcase"),
  );
  const hoverHint = h(
    "span",
    "hidden items-center gap-1 rounded-full border border-line/80 bg-canvas/85 px-2.5 py-1 text-[11px] font-medium text-ink-soft transition-all duration-300 group-hover:translate-y-1 group-hover:opacity-0 sm:inline-flex",
    "Hover untuk scroll ↕",
  );
  stageMeta.append(liveBadge, hoverHint);
  stage.append(stageMeta);

  // Dual-Device Mockup Container
  const mockupWrap = h("div", "relative pr-3 sm:pr-7");

  const browserFrame = h(
    "div",
    "overflow-hidden rounded-xl border border-slate-300/80 bg-canvas shadow-[0_18px_40px_-15px_rgba(23,37,84,0.28)]",
  );
  const browserBar = h(
    "div",
    "flex h-7 items-center justify-between border-b border-line bg-surface px-3",
  );
  const dots = h("div", "flex items-center gap-1.5");
  dots.append(
    h("span", "size-2 rounded-full bg-slate-300"),
    h("span", "size-2 rounded-full bg-slate-300"),
    h("span", "size-2 rounded-full bg-slate-300"),
  );
  const domainPill = h(
    "span",
    "max-w-[11rem] truncate rounded border border-line bg-canvas px-2.5 py-0.5 font-mono text-[10px] text-ink-soft",
    deriveDomainLabel(project, brand),
  );
  browserBar.append(dots, domainPill, h("span", "w-5"));

  const viewport = h("div", "h-[160px] overflow-hidden bg-brand-dark sm:h-[205px]");
  if (imageUrl) {
    const img = h("img", "portfolio-scroll-img block size-full object-cover object-top");
    img.src = imageUrl;
    img.alt = `Pratinjau desktop ${brand}`;
    img.loading = "lazy";
    viewport.append(img);
  } else {
    viewport.append(createArchitecturalFallback(brand, project.category));
  }
  browserFrame.append(browserBar, viewport);

  if (demo) {
    const stageLink = h(
      "a",
      "block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
    );
    stageLink.href = demo;
    stageLink.setAttribute("aria-label", `Buka demo ${brand}`);
    if (!internal) {
      stageLink.target = "_blank";
      stageLink.rel = "noopener noreferrer";
    }
    stageLink.append(browserFrame);
    mockupWrap.append(stageLink);
  } else {
    mockupWrap.append(browserFrame);
  }

  // Overlapping Floating Mobile Phone Mockup
  const phone = h(
    "div",
    "pointer-events-none absolute -bottom-2.5 right-0 w-[60px] rounded-[12px] border border-slate-700/80 bg-slate-950 p-1 shadow-2xl transition-transform duration-300 group-hover:-translate-y-1.5 sm:w-[82px] sm:rounded-[14px] sm:p-1.5",
  );
  phone.setAttribute("aria-hidden", "true");
  phone.append(h("div", "mx-auto mb-1 h-1 w-6 rounded-full bg-slate-800 sm:w-7"));
  const phoneScreen = h(
    "div",
    "h-[100px] overflow-hidden rounded-[8px] bg-brand-dark sm:h-[130px] sm:rounded-[9px]",
  );
  const mobileSrc = imageUrl ? deriveMobileImage(imageUrl) : null;
  if (mobileSrc || imageUrl) {
    const mImg = h("img", "block size-full object-cover object-top");
    mImg.src = mobileSrc ?? imageUrl!;
    mImg.alt = "";
    mImg.loading = "lazy";
    if (mobileSrc && imageUrl) {
      mImg.addEventListener("error", () => {
        if (mImg.dataset.fallbackDone) return;
        mImg.dataset.fallbackDone = "1";
        mImg.src = imageUrl;
      });
    }
    phoneScreen.append(mImg);
  } else {
    const miniFallback = h(
      "div",
      "flex size-full flex-col gap-1.5 bg-gradient-to-b from-brand-dark to-brand p-2",
    );
    miniFallback.append(
      h("div", "h-2 w-8 rounded-full bg-accent/60"),
      h("div", "h-6 rounded bg-canvas/15"),
      h("div", "h-4 rounded bg-canvas/10"),
      h("div", "mt-auto h-3 rounded bg-canvas/80"),
    );
    phoneScreen.append(miniFallback);
  }
  phone.append(phoneScreen);
  mockupWrap.append(phone);
  stage.append(mockupWrap);

  // Card Body
  const info = h("div", "flex flex-1 flex-col p-4 sm:p-5");
  info.append(
    h(
      "span",
      `inline-flex w-fit rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] ${categoryPillClass(project.category)}`,
      project.category,
    ),
    h(
      "h3",
      "mt-2.5 text-base font-bold leading-snug tracking-[-0.02em] text-brand-dark sm:text-lg",
      brand,
    ),
  );
  if (subtitle) {
    info.append(h("p", "mt-1 text-sm font-medium text-ink-soft", subtitle));
  }
  info.append(
    h(
      "p",
      "mb-4 mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft",
      project.description,
    ),
  );

  // Card Footer Actions
  const footer = h(
    "div",
    "mt-auto grid grid-cols-2 gap-2.5 border-t border-line/80 pt-3.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5 sm:pt-4",
  );
  if (demo) {
    const link = h(
      "a",
      "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl bg-brand-dark px-3 text-xs font-semibold text-canvas transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:gap-2 sm:px-4 sm:text-sm",
    );
    link.href = demo;
    if (!internal) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    link.append(document.createTextNode(`${viewLabel} `));
    link.append(
      h(
        "span",
        "transition-transform duration-200 group-hover:translate-x-0.5",
        internal ? "→" : "↗",
      ),
    );
    footer.append(link);
  }

  const validWa = /^628\d{8,12}$/.test(whatsappNumber ?? "") ? whatsappNumber : null;
  const orderMsg = `Halo Wirocode, saya tertarik membuat website serupa dengan ${brand} (${project.category}).`;
  const orderBtn = h(
    "a",
    "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl border border-line bg-canvas px-3 text-xs font-semibold text-brand-dark transition-colors hover:border-brand/40 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-3.5 sm:text-sm",
    "Pesan Serupa",
  );
  if (validWa) {
    orderBtn.href = `https://wa.me/${validWa}?text=${encodeURIComponent(orderMsg)}`;
    orderBtn.target = "_blank";
    orderBtn.rel = "noopener noreferrer";
  } else {
    orderBtn.href = "#kontak";
  }
  footer.append(orderBtn);

  info.append(footer);
  card.append(stage, info);
  return card;
}

function createFilters(list: HTMLElement, projects: PortfolioProject[]): HTMLElement | null {
  const categories = [...new Set(projects.map((p) => p.category))];
  if (categories.length < 2) return null;
  const bar = h(
    "div",
    "mb-5 flex gap-2 overflow-x-auto pb-1 sm:mb-6 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0",
  );
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Filter kategori portofolio");
  const buttons: HTMLButtonElement[] = [];
  const apply = (selected: string) => {
    list.querySelectorAll<HTMLElement>(".project-card").forEach((card) => {
      card.hidden = selected !== "" && card.dataset.category !== selected;
    });
    buttons.forEach((b) => {
      const active = (b.dataset.value ?? "") === selected;
      b.setAttribute("aria-pressed", String(active));
      b.className = `min-h-9 shrink-0 rounded-full border px-3.5 text-xs font-semibold transition-all sm:min-h-9 sm:px-3.5 sm:text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active
          ? "border-brand-dark bg-brand-dark text-canvas shadow-sm"
          : "border-line bg-canvas text-ink-soft hover:border-brand-dark hover:text-brand-dark"
      }`;
    });
  };
  for (const [label, value] of [
    ["Semua", ""],
    ...categories.map((c) => [c, c]),
  ] as [string, string][]) {
    const b = h("button", "", label);
    b.type = "button";
    b.dataset.value = value;
    b.addEventListener("click", () => apply(value));
    buttons.push(b);
    bar.append(b);
  }
  apply("");
  return bar;
}

export async function renderPortfolio(whatsappNumber?: string): Promise<void> {
  const list = document.querySelector<HTMLElement>("#portfolio-list");
  if (!list) return;
  const message = (text: string) => {
    const box = h(
      "div",
      "md:col-span-2 rounded-2xl border border-dashed border-line bg-canvas px-6 py-10 sm:px-8 sm:py-12",
    );
    box.append(h("p", "max-w-prose text-sm leading-relaxed text-ink-soft", text));
    list.replaceChildren(box);
  };
  try {
    const response = await fetch("/api/portfolio");
    if (!response.ok) throw new Error(`/api/portfolio gagal dimuat (${response.status}).`);
    const projects = (await response.json()) as PortfolioProject[];
    if (projects.length === 0) return message(list.dataset.emptyMessage ?? "");
    const view = list.dataset.viewLabel ?? "Lihat Live Demo";
    list.replaceChildren(...projects.map((p) => createProjectCard(p, view, whatsappNumber)));
    const existingFilter = list.previousElementSibling;
    if (existingFilter?.getAttribute("role") === "group") {
      existingFilter.remove();
    }
    const filters = createFilters(list, projects);
    if (filters) list.before(filters);
  } catch (error) {
    console.error("Portofolio tidak dapat dimuat", error);
    message(list.dataset.emptyMessage ?? "");
  }
}
