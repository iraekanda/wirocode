import {
  parseAboutFeatures,
  parseAboutSteps,
  parseCustomSections,
  parseFooterSolutions,
  parseSectionOrder,
  parseTrustBarItems,
  safeSectionHref,
  type CustomSection,
  type FeatureIconId,
} from "./homepage-defaults";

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
    const key = node.dataset.cms ?? "";
    const value = settings[key];
    if (!value) return;
    if (key === "siteName" && node.hasAttribute("data-cms-wordmark")) {
      const variant = node.dataset.cmsWordmark === "brand" ? "brand" : "light";
      const primaryClass =
        variant === "brand"
          ? "font-extrabold text-[#1E3A8A]"
          : "font-extrabold text-canvas";
      const secondaryClass =
        variant === "brand"
          ? "font-semibold text-[#3B82F6]"
          : "font-semibold text-[#93C5FD]";
      const trimmed = value.trim();
      if (trimmed.length > 4 && trimmed.toLowerCase().endsWith("code")) {
        const leadSpan = document.createElement("span");
        leadSpan.className = primaryClass;
        leadSpan.textContent = trimmed.slice(0, -4);
        const suffixSpan = document.createElement("span");
        suffixSpan.className = secondaryClass;
        suffixSpan.textContent = trimmed.slice(-4);
        node.replaceChildren(leadSpan, suffixSpan);
        return;
      }
      const leadSpan = document.createElement("span");
      leadSpan.className = primaryClass;
      leadSpan.textContent = trimmed;
      node.replaceChildren(leadSpan);
      return;
    }
    if (key === "heroTitle") {
      const words = value.trim().split(/\s+/);
      if (words.length > 2) {
        const highlight = document.createElement("span");
        highlight.className = "text-brand";
        highlight.textContent = words.slice(-2).join(" ");
        node.replaceChildren(
          document.createTextNode(`${words.slice(0, -2).join(" ")} `),
          highlight,
        );
        return;
      }
    }
    node.textContent = value;
  });

  if (settings.siteDescription) {
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", settings.siteDescription);
  }

  const trustBarContainer = document.querySelector<HTMLElement>("#trust-bar-items");
  const trustBarLabels = parseTrustBarItems(settings.trustBarItems);
  if (trustBarContainer && trustBarLabels) {
    const svgNs = "http://www.w3.org/2000/svg";
    const nodes = trustBarLabels.map((label) => {
      const row = document.createElement("div");
      row.className =
        "inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-canvas px-3 py-1.5 text-xs font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:text-[13px]";
      const svg = document.createElementNS(svgNs, "svg");
      svg.setAttribute("class", "size-3.5 shrink-0 text-brand");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2.2");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS(svgNs, "path");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      path.setAttribute("d", "M5 13l4 4L19 7");
      svg.append(path);
      const span = document.createElement("span");
      span.textContent = label;
      row.append(svg, span);
      return row;
    });
    trustBarContainer.replaceChildren(...nodes);
  }

  const parsedFeatures = parseAboutFeatures(settings.aboutFeaturesJson);
  const featuresBox = document.querySelector<HTMLElement>("#about-features-box");
  const featuresList = document.querySelector<HTMLElement>("#about-features-list");
  if (parsedFeatures && featuresList) {
    if (featuresBox) featuresBox.hidden = parsedFeatures.length === 0;
    const tones = [
      {
        badge: "border-sky-200/80 bg-gradient-to-br from-sky-50 to-blue-100/70 text-brand group-hover:bg-none group-hover:border-brand group-hover:bg-brand group-hover:text-canvas",
        num: "text-brand/60",
      },
      {
        badge: "border-teal-200/80 bg-gradient-to-br from-teal-50 to-emerald-100/70 text-teal-700 group-hover:bg-none group-hover:border-teal-600 group-hover:bg-teal-600 group-hover:text-canvas",
        num: "text-teal-700/60",
      },
      {
        badge: "border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-100/70 text-amber-700 group-hover:bg-none group-hover:border-amber-600 group-hover:bg-amber-600 group-hover:text-canvas",
        num: "text-amber-700/60",
      },
      {
        badge: "border-indigo-200/80 bg-gradient-to-br from-indigo-50 to-violet-100/70 text-indigo-700 group-hover:bg-none group-hover:border-indigo-600 group-hover:bg-indigo-600 group-hover:text-canvas",
        num: "text-indigo-700/60",
      },
    ];
    const featureIconSvg = (iconId: FeatureIconId): SVGSVGElement => {
      const svgNs = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNs, "svg");
      svg.setAttribute("class", "size-5");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.7");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      const addPath = (d: string) => {
        const p = document.createElementNS(svgNs, "path");
        p.setAttribute("d", d);
        svg.append(p);
      };
      if (iconId === "devices") {
        const rect = document.createElementNS(svgNs, "rect");
        rect.setAttribute("x", "3");
        rect.setAttribute("y", "4");
        rect.setAttribute("width", "18");
        rect.setAttribute("height", "13");
        rect.setAttribute("rx", "2");
        svg.append(rect);
        addPath("M8 21h8m-4-4v4");
      } else if (iconId === "target") {
        for (const r of ["8", "3"]) {
          const c = document.createElementNS(svgNs, "circle");
          c.setAttribute("cx", "12");
          c.setAttribute("cy", "12");
          c.setAttribute("r", r);
          svg.append(c);
        }
        addPath("m14.5 9.5 5-5m-4 0h4v4");
      } else if (iconId === "manage") {
        addPath("M4 6h16M4 12h16M4 18h16");
        for (const [cx, cy] of [["8", "6"], ["15", "12"], ["10", "18"]]) {
          const c = document.createElementNS(svgNs, "circle");
          c.setAttribute("cx", cx);
          c.setAttribute("cy", cy);
          c.setAttribute("r", "1.5");
          svg.append(c);
        }
      } else if (iconId === "bolt") {
        addPath("M13 2L4 14h7l-1 8 9-12h-7l1-8Z");
      } else if (iconId === "shield") {
        addPath("M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z");
        addPath("m9.5 12 1.8 1.8 3.5-3.6");
      } else {
        addPath("M20 11.5a8 8 0 0 1-8 8 8.8 8.8 0 0 1-4-.9L4 20l1.4-3.5a8 8 0 1 1 14.6-5Z");
        addPath("M8.5 9.5c.5 2.5 2 4 4.5 5");
      }
      return svg;
    };

    const cards = parsedFeatures.map((feature, idx) => {
      const tone = tones[idx % tones.length]!;
      const article = document.createElement("article");
      article.className =
        "group rounded-2xl border border-stone-200/90 bg-canvas p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_24px_-14px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-stone-300 hover:shadow-lg sm:p-5";
      const top = document.createElement("div");
      top.className = "flex items-center justify-between gap-2";
      const badge = document.createElement("span");
      badge.className = `grid size-10 place-items-center rounded-xl border transition-all duration-300 group-hover:scale-105 ${tone.badge}`;
      badge.setAttribute("aria-hidden", "true");
      badge.append(featureIconSvg(feature.icon));
      const num = document.createElement("span");
      num.className = `font-mono text-xs font-bold ${tone.num}`;
      num.textContent = String(idx + 1).padStart(2, "0");
      top.append(badge, num);

      const h3 = document.createElement("h3");
      h3.className = "mt-3.5 text-[15px] font-bold leading-snug tracking-[-0.01em] text-brand-dark";
      h3.textContent = feature.title;
      const p = document.createElement("p");
      p.className = "mt-1.5 text-sm leading-relaxed text-ink-soft";
      p.textContent = feature.description;
      article.append(top, h3, p);
      return article;
    });
    featuresList.replaceChildren(...cards);
  }

  const parsedSteps = parseAboutSteps(settings.aboutStepsJson);
  const stepsWrap = document.querySelector<HTMLElement>("#about-steps-wrap");
  const stepsList = document.querySelector<HTMLElement>("#about-steps-list");
  if (parsedSteps && stepsList) {
    if (stepsWrap) stepsWrap.hidden = parsedSteps.length === 0;
    const stepTones = [
      "border-sky-200 bg-sky-50 text-brand group-hover:border-brand group-hover:bg-brand group-hover:text-canvas",
      "border-teal-200 bg-teal-50 text-teal-700 group-hover:border-teal-600 group-hover:bg-teal-600 group-hover:text-canvas",
      "border-amber-200 bg-amber-50 text-amber-700 group-hover:border-amber-600 group-hover:bg-amber-600 group-hover:text-canvas",
      "border-indigo-200 bg-indigo-50 text-indigo-700 group-hover:border-indigo-600 group-hover:bg-indigo-600 group-hover:text-canvas",
    ];
    const lgColsClass =
      parsedSteps.length <= 1
        ? "lg:grid-cols-1 max-w-md mx-auto"
        : parsedSteps.length === 2
          ? "lg:grid-cols-2"
          : parsedSteps.length === 3
            ? "lg:grid-cols-3"
            : "lg:grid-cols-4";
    stepsList.className = `relative grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-4 ${lgColsClass}`;

    const stepNodes: HTMLElement[] = [];
    if (parsedSteps.length >= 2) {
      const line = document.createElement("div");
      line.className =
        "absolute left-[12.5%] right-[12.5%] top-10 hidden h-px bg-gradient-to-r from-sky-400/40 via-teal-400/50 via-amber-400/50 to-indigo-400/40 lg:block";
      line.setAttribute("aria-hidden", "true");
      stepNodes.push(line);
    }
    parsedSteps.forEach((step, idx) => {
      const article = document.createElement("article");
      article.className =
        "group relative z-10 flex flex-col items-center rounded-2xl border border-stone-200/90 bg-canvas p-4 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_24px_-14px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-stone-300 hover:shadow-md sm:p-5";
      const badge = document.createElement("span");
      badge.className = `grid size-10 place-items-center rounded-full border text-xs font-bold tracking-wide shadow-xs transition-colors duration-300 ${stepTones[idx % stepTones.length]!}`;
      badge.textContent = String(idx + 1).padStart(2, "0");
      const h4 = document.createElement("h4");
      h4.className = "mt-3.5 text-[15px] font-bold leading-snug text-brand-dark";
      h4.textContent = step.title;
      const p = document.createElement("p");
      p.className = "mt-1.5 text-sm leading-relaxed text-ink-soft";
      p.textContent = step.description;
      article.append(badge, h4, p);
      stepNodes.push(article);
    });
    stepsList.replaceChildren(...stepNodes);
  }

  const parsedSolutions = parseFooterSolutions(settings.footerSolutionsJson);
  const footerSolutionsEl = document.querySelector<HTMLElement>("#footer-solutions");
  if (parsedSolutions && footerSolutionsEl) {
    const items = parsedSolutions.map((sol) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "transition-colors hover:text-canvas";
      a.href = safeSectionHref(sol.href) ?? "#portofolio";
      a.textContent = sol.label;
      if (a.href.startsWith("http")) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      li.append(a);
      return li;
    });
    footerSolutionsEl.replaceChildren(...items);
  }

  const mainEl = document.querySelector<HTMLElement>("#main-content");
  if (mainEl) {
    mainEl.querySelectorAll("[data-cms-custom-section]").forEach((n) => n.remove());
    document.querySelectorAll("[data-cms-custom-nav]").forEach((n) => n.remove());

    const customSections = parseCustomSections(settings.customSectionsJson).filter(
      (s) => s.active,
    );
    const desktopNav = document.querySelector<HTMLElement>('header nav[aria-label="Navigasi utama"]');
    const mobileNavList = document.querySelector<HTMLElement>("#mobile-bottom-nav-list");
    const footerNav = document.querySelector<HTMLElement>("#footer-nav");

    const buildCustomSection = (sec: CustomSection): HTMLElement => {
      const isBrand = sec.theme === "brand";
      const sectionBg =
        sec.theme === "tint"
          ? "border-b border-line/70 bg-[#F4F7FB]"
          : sec.theme === "warm"
            ? "border-b border-stone-200/80 bg-[#FAF8F4]"
            : sec.theme === "brand"
              ? "cta-surface border-b border-canvas/10 text-canvas"
              : "border-b border-line/70 bg-canvas";
      const sectionEl = document.createElement("section");
      sectionEl.id = `bagian-${sec.id}`;
      sectionEl.dataset.cmsCustomSection = sec.id;
      sectionEl.className = `${sectionBg} py-10 sm:py-12 lg:py-16`;

      const container = document.createElement("div");
      container.className = "mx-auto w-full max-w-[1060px] px-5 sm:px-8 lg:px-10";

      const head = document.createElement("div");
      head.className = "mb-6 grid gap-3 sm:mb-8 sm:gap-4 lg:mb-10 lg:grid-cols-12 lg:items-end lg:gap-6";
      const titleCol = document.createElement("div");
      titleCol.className = "lg:col-span-7";
      if (sec.eyebrow) {
        const ey = document.createElement("p");
        ey.className = `inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] ${isBrand ? "text-sky-200" : "text-brand"}`;
        const line = document.createElement("span");
        line.className = `h-px w-6 ${isBrand ? "bg-sky-300" : "bg-brand"}`;
        line.setAttribute("aria-hidden", "true");
        ey.append(line, document.createTextNode(sec.eyebrow));
        titleCol.append(ey);
      }
      const h2 = document.createElement("h2");
      h2.className = `mt-2.5 text-balance text-2xl font-bold leading-tight tracking-[-0.025em] sm:text-3xl ${isBrand ? "text-canvas" : "text-brand-dark"}`;
      h2.textContent = sec.title;
      titleCol.append(h2);
      head.append(titleCol);

      if (sec.description) {
        const desc = document.createElement("p");
        desc.className = `max-w-xl text-sm leading-relaxed sm:text-[15px] lg:col-span-5 lg:justify-self-end ${isBrand ? "text-blue-100/85" : "text-ink-soft"}`;
        desc.textContent = sec.description;
        head.append(desc);
      }
      container.append(head);

      if (sec.items.length > 0) {
        const grid = document.createElement("div");
        const colsClass =
          sec.items.length === 1
            ? "grid-cols-1 max-w-2xl"
            : sec.items.length === 2
              ? "grid-cols-1 md:grid-cols-2"
              : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
        grid.className = `grid gap-5 sm:gap-5 ${colsClass}`;
        for (const cardData of sec.items) {
          const card = document.createElement("article");
          card.className = isBrand
            ? "rounded-2xl border border-canvas/15 bg-canvas/10 p-5 backdrop-blur-sm"
            : "rounded-2xl border border-line bg-canvas p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md";
          if (cardData.meta) {
            const meta = document.createElement("span");
            meta.className = isBrand
              ? "inline-block rounded-full border border-canvas/20 bg-canvas/10 px-2.5 py-0.5 text-[11px] font-bold text-sky-200"
              : "inline-block rounded-full border border-brand/15 bg-brand/[0.06] px-2.5 py-0.5 text-[11px] font-bold text-brand";
            meta.textContent = cardData.meta;
            card.append(meta);
          }
          if (cardData.title) {
            const h3 = document.createElement("h3");
            h3.className = `${cardData.meta ? "mt-2.5" : ""} text-base font-bold leading-snug ${isBrand ? "text-canvas" : "text-brand-dark"}`;
            h3.textContent = cardData.title;
            card.append(h3);
          }
          if (cardData.description) {
            const p = document.createElement("p");
            p.className = `mt-2 text-sm leading-relaxed ${isBrand ? "text-blue-100/85" : "text-ink-soft"}`;
            p.textContent = cardData.description;
            card.append(p);
          }
          grid.append(card);
        }
        container.append(grid);
      }

      sectionEl.append(container);
      return sectionEl;
    };

    for (const sec of customSections) {
      const sectionNode = buildCustomSection(sec);
      const ctaNode = mainEl.querySelector("#cta-banner");
      if (ctaNode) mainEl.insertBefore(sectionNode, ctaNode);
      else mainEl.append(sectionNode);

      if (sec.navLabel) {
        const href = `#bagian-${sec.id}`;
        if (desktopNav) {
          const a = document.createElement("a");
          a.className = "nav-link rounded-md px-2 py-2";
          a.href = href;
          a.dataset.cmsCustomNav = sec.id;
          a.textContent = sec.navLabel;
          desktopNav.append(a);
        }
        if (mobileNavList) {
          const a = document.createElement("a");
          a.className =
            "mobile-nav-link group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium text-blue-100/75 transition-colors hover:text-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
          a.href = href;
          a.dataset.cmsCustomNav = sec.id;
          const svgNs = "http://www.w3.org/2000/svg";
          const icon = document.createElementNS(svgNs, "svg");
          icon.setAttribute("class", "size-5 shrink-0");
          icon.setAttribute("viewBox", "0 0 24 24");
          icon.setAttribute("fill", "none");
          icon.setAttribute("stroke", "currentColor");
          icon.setAttribute("stroke-width", "1.8");
          icon.setAttribute("stroke-linecap", "round");
          icon.setAttribute("stroke-linejoin", "round");
          icon.setAttribute("aria-hidden", "true");
          for (const d of [
            "M12 3l9 4.5-9 4.5-9-4.5L12 3z",
            "M3 12l9 4.5 9-4.5",
            "M3 16.5l9 4.5 9-4.5",
          ]) {
            const p = document.createElementNS(svgNs, "path");
            p.setAttribute("d", d);
            icon.append(p);
          }
          const span = document.createElement("span");
          span.className = "max-w-full truncate leading-none";
          span.textContent = sec.navLabel;
          a.append(icon, span);
          mobileNavList.append(a);
        }
        if (footerNav) {
          const li = document.createElement("li");
          li.dataset.cmsCustomNav = sec.id;
          const a = document.createElement("a");
          a.className = "transition-colors hover:text-canvas";
          a.href = href;
          a.textContent = sec.navLabel;
          li.append(a);
          footerNav.append(li);
        }
      }
    }

    const order = parseSectionOrder(settings.sectionOrderJson);
    const fixedAfterOrder: HTMLElement[] = [];
    for (const id of order) {
      const target =
        mainEl.querySelector<HTMLElement>(`#${CSS.escape(id)}`) ??
        mainEl.querySelector<HTMLElement>(`#bagian-${CSS.escape(id)}`);
      if (target && target.id !== "beranda") {
        fixedAfterOrder.push(target);
      }
    }
    for (const custom of Array.from(
      mainEl.querySelectorAll<HTMLElement>("[data-cms-custom-section]"),
    )) {
      if (!fixedAfterOrder.includes(custom)) {
        const ctaIdx = fixedAfterOrder.findIndex((el) => el.id === "cta-banner");
        if (ctaIdx >= 0) fixedAfterOrder.splice(ctaIdx, 0, custom);
        else fixedAfterOrder.push(custom);
      }
    }
    for (const node of fixedAfterOrder) {
      mainEl.append(node);
    }
    window.dispatchEvent(new Event("resize"));
  }

  const sectionToggleMap: Array<[string, string, string | null]> = [
    ["showTrustBar", "trustBar", null],
    ["showServices", "services", "#layanan"],
    ["showPortfolio", "portfolio", "#portofolio"],
    ["showAbout", "about", "#tentang"],
    ["showCtaBanner", "ctaBanner", null],
  ];
  for (const [settingKey, sectionName, navHref] of sectionToggleMap) {
    const isHidden = settings[settingKey] === "0";
    document
      .querySelectorAll<HTMLElement>(`[data-cms-section="${sectionName}"]`)
      .forEach((node) => {
        node.hidden = isHidden;
      });
    if (navHref) {
      document
        .querySelectorAll<HTMLAnchorElement>(`[data-site-nav] a[href="${navHref}"]`)
        .forEach((link) => {
          link.hidden = isHidden;
        });
    }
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

export { renderPortfolio } from "../portfolio/renderer";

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
      const card = document.createElement("blockquote");
      card.className =
        "flex flex-col justify-between rounded-2xl border border-line bg-canvas p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] sm:p-6";
      const body = document.createElement("div");
      const quoteMark = document.createElement("span");
      quoteMark.className = "block font-serif text-3xl font-bold leading-none text-brand/30";
      quoteMark.textContent = "“";
      quoteMark.setAttribute("aria-hidden", "true");
      const p = document.createElement("p");
      p.className = "mt-2 text-sm leading-relaxed text-ink sm:text-[15px]";
      p.textContent = t.content;
      body.append(quoteMark, p);

      const author = document.createElement("footer");
      author.className = "mt-5 flex items-center gap-3 border-t border-line/80 pt-3.5";
      const initial = (t.name.trim()[0] ?? "W").toUpperCase();
      const avatar = document.createElement("span");
      avatar.className =
        "grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 text-xs font-bold text-brand";
      avatar.textContent = initial;
      avatar.setAttribute("aria-hidden", "true");
      const meta = document.createElement("div");
      meta.className = "min-w-0";
      const nameEl = document.createElement("p");
      nameEl.className = "truncate text-sm font-bold text-brand-dark";
      nameEl.textContent = t.name;
      const companyEl = document.createElement("p");
      companyEl.className = "truncate text-xs text-ink-soft";
      companyEl.textContent = t.company;
      meta.append(nameEl, companyEl);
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
