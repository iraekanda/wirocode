export type PublicSettings = Record<string, string>;

const socialLabels: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  youtube: "YouTube",
};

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

export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} gagal dimuat (${response.status}).`);
  return (await response.json()) as T;
}

/** Menerapkan pengaturan dari CMS ke halaman. Mengembalikan pengaturan (atau objek kosong). */
export async function applySettings(): Promise<PublicSettings> {
  let settings: PublicSettings = {};
  try {
    settings = await fetchJson<PublicSettings>("/api/settings");
  } catch (error) {
    console.error("Pengaturan CMS tidak dapat dimuat", error);
    return settings;
  }

  document.querySelectorAll<HTMLElement>("[data-cms]").forEach((node) => {
    const value = settings[node.dataset.cms ?? ""];
    if (value) node.textContent = value;
  });

  if (settings.siteDescription) {
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", settings.siteDescription);
  }

  if (/^628\d{8,12}$/.test(settings.whatsappNumber ?? "")) {
    const message =
      settings.whatsappMessage ||
      "Halo Wirocode, saya ingin konsultasi mengenai pembuatan website atau solusi digital untuk kebutuhan saya.";
    document.querySelectorAll<HTMLAnchorElement>("[data-wa-link]").forEach((link) => {
      link.href = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
  }

  const contact = document.querySelector<HTMLElement>("#footer-contact");
  if (contact) {
    const items: HTMLElement[] = [];
    const addLink = (label: string, href: string, external: boolean) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = href;
      a.textContent = label;
      a.className = "transition-colors hover:text-canvas";
      if (external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      li.append(a);
      items.push(li);
    };
    if (settings.email) addLink(settings.email, `mailto:${settings.email}`, false);
    if (settings.address) {
      const li = document.createElement("li");
      li.textContent = settings.address;
      items.push(li);
    }
    for (const [key, label] of Object.entries(socialLabels)) {
      const url = settings[key] ? safeHttpUrl(settings[key]) : null;
      if (url) addLink(label, url, true);
    }
    if (items.length > 0) {
      contact.replaceChildren(...items);
      contact.hidden = false;
    }
  }

  return settings;
}

interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string | null;
  demoUrl: string | null;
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

function deriveDomainLabel(project: Project, brand: string): string {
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

function deriveMobileImage(imageUrl: string): string | null {
  if (/^\/portfolio\/[^/]+\.(?:webp|png|jpe?g)$/i.test(imageUrl)) {
    return imageUrl.replace(/(\.(?:webp|png|jpe?g))$/i, "-mobile$1");
  }
  return null;
}

function createArchitecturalFallback(brand: string, category: string): HTMLElement {
  const wrap = h(
    "div",
    "flex size-full flex-col justify-between bg-gradient-to-br from-brand-dark via-[#1b316b] to-brand p-4 text-canvas",
  );
  const top = h("div", "flex items-center justify-between");
  top.append(
    h("span", "rounded-md border border-canvas/15 bg-canvas/10 px-2 py-0.5 text-[10px] font-semibold text-accent", category),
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
  if (normalized.includes("cafe") || normalized.includes("f&b")) return "border-orange-200/80 bg-orange-50 text-orange-800";
  if (normalized.includes("travel")) return "border-teal-200/80 bg-teal-50 text-teal-800";
  return "border-sky-200/80 bg-sky-50 text-brand";
}

function createProjectCard(
  project: Project,
  viewLabel: string,
  whatsappNumber?: string,
): HTMLElement {
  const [brandRaw, ...rest] = project.title.split(" — ");
  const brand = brandRaw || project.title;
  const subtitle = rest.join(" — ");

  const internal = project.demoUrl?.startsWith("/") && !project.demoUrl.startsWith("//");
  const demo = internal ? project.demoUrl : project.demoUrl ? safeHttpUrl(project.demoUrl) : null;
  const imageUrl = project.imageUrl ? safeAssetUrl(project.imageUrl) : null;

  const card = h(
    "article",
    "project-card group flex flex-col overflow-hidden rounded-2xl border border-line bg-canvas shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-14px_rgba(15,23,42,0.1)] transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/35 hover:shadow-[0_24px_48px_-16px_rgba(23,37,84,0.18)]",
  );
  card.dataset.category = project.category;

  // Color Isolation Stage
  const stage = h(
    "div",
    "portfolio-stage-pattern relative border-b border-line/80 p-5 pb-8 sm:p-6 sm:pb-8",
  );

  // Top Stage Badges
  const stageMeta = h("div", "mb-4 flex items-center justify-between gap-2");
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
  const mockupWrap = h("div", "relative pr-5 sm:pr-9");

  // Desktop Browser Frame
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

  const viewport = h("div", "h-[220px] overflow-hidden bg-brand-dark sm:h-[245px]");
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
    "pointer-events-none absolute -bottom-3 right-0 w-[76px] rounded-[16px] border border-slate-700/80 bg-slate-950 p-1.5 shadow-2xl transition-transform duration-300 group-hover:-translate-y-1.5 sm:w-[92px]",
    "",
  );
  phone.setAttribute("aria-hidden", "true");
  phone.append(h("div", "mx-auto mb-1 h-1 w-7 rounded-full bg-slate-800"));
  const phoneScreen = h(
    "div",
    "h-[126px] overflow-hidden rounded-[10px] bg-brand-dark sm:h-[146px]",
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
    const miniFallback = h("div", "flex size-full flex-col gap-1.5 bg-gradient-to-b from-brand-dark to-brand p-2");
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
  const info = h("div", "flex flex-1 flex-col p-6 sm:p-7");
  info.append(
    h(
      "span",
      `inline-flex w-fit rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] ${categoryPillClass(project.category)}`,
      project.category,
    ),
    h("h3", "mt-3 text-lg font-bold leading-snug tracking-[-0.02em] text-brand-dark sm:text-xl", brand),
  );
  if (subtitle) {
    info.append(h("p", "mt-1 text-sm font-medium text-ink-soft", subtitle));
  }
  info.append(
    h("p", "mb-6 mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-soft", project.description),
  );

  // Card Footer Actions
  const footer = h(
    "div",
    "mt-auto flex flex-wrap items-center gap-3 border-t border-line/80 pt-5",
  );
  if (demo) {
    const link = h(
      "a",
      "inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-dark px-5 text-sm font-semibold text-canvas transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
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
    "inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-canvas px-4 text-sm font-semibold text-brand-dark transition-colors hover:border-brand/40 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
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

function createFilters(list: HTMLElement, projects: Project[]): HTMLElement | null {
  const categories = [...new Set(projects.map((p) => p.category))];
  if (categories.length < 2) return null;
  const bar = h("div", "mb-8 flex flex-wrap gap-2.5");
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
      b.className = `min-h-11 rounded-full border px-4 text-xs font-semibold transition-all sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active
          ? "border-brand-dark bg-brand-dark text-canvas shadow-sm"
          : "border-line bg-canvas text-ink-soft hover:border-brand-dark hover:text-brand-dark"
      }`;
    });
  };
  for (const [label, value] of [["Semua", ""], ...categories.map((c) => [c, c])] as [string, string][]) {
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
    const box = h("div", "md:col-span-2 rounded-2xl border border-dashed border-line bg-canvas px-6 py-10 sm:px-8 sm:py-12");
    box.append(h("p", "max-w-prose text-sm leading-relaxed text-ink-soft", text));
    list.replaceChildren(box);
  };
  try {
    const projects = await fetchJson<Project[]>("/api/portfolio");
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

interface Testimonial {
  id: string;
  name: string;
  company: string;
  content: string;
}

export async function renderTestimonials(): Promise<void> {
  const list = document.querySelector<HTMLElement>("#testimonial-list");
  const section = document.querySelector<HTMLElement>("#testimoni");
  if (!list || !section) return;
  try {
    const items = await fetchJson<Testimonial[]>("/api/testimonials");
    if (items.length === 0) return;
    list.replaceChildren(
      ...items.map((t) => {
        const card = h(
          "blockquote",
          "flex flex-col justify-between rounded-2xl border border-line bg-canvas p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] sm:p-7",
        );
        const body = h("div");
        const quoteMark = h(
          "span",
          "block font-serif text-4xl font-bold leading-none text-brand/30",
          "“",
        );
        quoteMark.setAttribute("aria-hidden", "true");
        const p = h("p", "mt-2 text-sm leading-relaxed text-ink sm:text-base", t.content);
        body.append(quoteMark, p);

        const author = h("footer", "mt-6 flex items-center gap-3 border-t border-line/80 pt-4");
        const initial = (t.name.trim()[0] ?? "W").toUpperCase();
        const avatar = h(
          "span",
          "grid size-10 shrink-0 place-items-center rounded-full bg-brand/10 text-sm font-bold text-brand",
          initial,
        );
        avatar.setAttribute("aria-hidden", "true");
        const meta = h("div", "min-w-0");
        meta.append(
          h("p", "truncate text-sm font-bold text-brand-dark", t.name),
          h("p", "truncate text-xs text-ink-soft", t.company),
        );
        author.append(avatar, meta);
        card.append(body, author);
        return card;
      }),
    );
    section.hidden = false;
  } catch (error) {
    console.error("Testimoni tidak dapat dimuat", error);
  }
}
