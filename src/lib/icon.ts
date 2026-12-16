const MAX_PLAIN_ICON_LENGTH = 20;
const MAX_ICON_HTML_LENGTH = 1_000;

const allowedTags = new Set([
  "i",
  "span",
  "svg",
  "path",
  "circle",
  "rect",
  "line",
  "polyline",
  "polygon",
  "g",
  "defs",
  "title",
]);

const allowedAttributes = new Set([
  "class",
  "aria-hidden",
  "aria-label",
  "role",
  "xmlns",
  "viewBox",
  "width",
  "height",
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "fill-rule",
  "clip-rule",
  "opacity",
  "transform",
  "d",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "points",
  "pathLength",
]);

const svgTags = new Set([
  "svg",
  "path",
  "circle",
  "rect",
  "line",
  "polyline",
  "polygon",
  "g",
  "defs",
  "title",
]);

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function findTagEnd(html: string, start: number): number {
  let quote = "";
  for (let index = start + 1; index < html.length; index += 1) {
    const character = html[index];
    if (quote) {
      if (character === quote) quote = "";
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
    } else if (character === ">") {
      return index;
    }
  }
  return -1;
}

function parseAttributes(source: string): string | null {
  const attributes: string[] = [];
  let index = 0;

  while (index < source.length) {
    while (/\s/.test(source[index] ?? "")) index += 1;
    if (index >= source.length) break;

    const nameStart = index;
    while (/[\w:.-]/.test(source[index] ?? "")) index += 1;
    const name = source.slice(nameStart, index);
    if (!name || !allowedAttributes.has(name)) return null;

    while (/\s/.test(source[index] ?? "")) index += 1;
    if (source[index] !== "=") return null;
    index += 1;
    while (/\s/.test(source[index] ?? "")) index += 1;

    let value: string;
    const quote = source[index];
    if (quote === '"' || quote === "'") {
      index += 1;
      const valueStart = index;
      while (index < source.length && source[index] !== quote) index += 1;
      if (index >= source.length) return null;
      value = source.slice(valueStart, index);
      index += 1;
    } else {
      const valueStart = index;
      while (index < source.length && !/[\s"'=<>`]/.test(source[index])) {
        index += 1;
      }
      if (valueStart === index) return null;
      value = source.slice(valueStart, index);
    }

    if (
      /[\u0000-\u001F\u007F]/.test(value) ||
      /(?:javascript|data):|url\s*\(/i.test(value)
    ) {
      return null;
    }
    attributes.push(` ${name}="${escapeHtml(value)}"`);
  }

  return attributes.join("");
}

export function sanitizeIconHtml(value: string): string | null {
  const icon = value.trim();
  if (!icon) return null;

  if (!icon.includes("<") && !icon.includes(">")) {
    if (icon.length > MAX_PLAIN_ICON_LENGTH) return null;
    return escapeHtml(icon);
  }

  if (icon.length > MAX_ICON_HTML_LENGTH || icon.includes("<!--")) return null;

  const output: string[] = [];
  const stack: string[] = [];
  let rootTag = "";
  let index = 0;

  while (index < icon.length) {
    const tagStart = icon.indexOf("<", index);
    if (tagStart === -1) {
      const text = icon.slice(index);
      if (text.trim() && stack.length === 0) return null;
      if (stack.length > 0) output.push(escapeHtml(text));
      break;
    }

    const text = icon.slice(index, tagStart);
    if (text.trim() && stack.length === 0) return null;
    if (stack.length > 0) output.push(escapeHtml(text));

    const tagEnd = findTagEnd(icon, tagStart);
    if (tagEnd === -1) return null;

    let tagSource = icon.slice(tagStart + 1, tagEnd).trim();
    if (!tagSource || tagSource.startsWith("!") || tagSource.startsWith("?")) {
      return null;
    }

    const closing = tagSource.startsWith("/");
    if (closing) {
      tagSource = tagSource.slice(1).trim();
      if (!/^[A-Za-z][A-Za-z0-9-]*$/.test(tagSource)) return null;
      const tagName = tagSource;
      if (stack.pop() !== tagName) return null;
      output.push(`</${tagName}>`);
      index = tagEnd + 1;
      continue;
    }

    const selfClosing = tagSource.endsWith("/");
    if (selfClosing) tagSource = tagSource.slice(0, -1).trim();
    const nameMatch = /^([A-Za-z][A-Za-z0-9-]*)([\s\S]*)$/.exec(tagSource);
    if (!nameMatch) return null;

    const tagName = nameMatch[1];
    if (!allowedTags.has(tagName)) return null;
    if (stack.length === 0 && rootTag) return null;
    if (stack.length === 0) rootTag = tagName;
    if (stack.length > 0 && rootTag === "svg" && !svgTags.has(tagName)) {
      return null;
    }
    if (stack.length > 0 && rootTag !== "svg" && tagName !== "span") {
      return null;
    }

    const attributes = parseAttributes(nameMatch[2]);
    if (attributes === null) return null;
    output.push(`<${tagName}${attributes}${selfClosing ? " /" : ""}>`);

    if (!selfClosing) stack.push(tagName);
    index = tagEnd + 1;
  }

  if (stack.length > 0 || !rootTag) return null;
  return output.join("");
}
