import { sanitizeIconHtml } from "../../src/lib/icon";

export interface ServiceInput {
  name: string;
  summary: string;
  icon: string;
  startingPrice: number | null;
  order: number;
  active: boolean;
  metaTitle: string;
  metaDescription: string;
}

export interface ServiceRow extends ServiceInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

type ValidationResult =
  | { ok: true; value: ServiceInput & { id?: string } }
  | { ok: false; response: Response };

function invalid(message: string): ValidationResult {
  return {
    ok: false,
    response: Response.json(
      { error: message },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    ),
  };
}

export async function readServiceInput(
  request: Request,
  requireId: boolean,
): Promise<ValidationResult> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_384) {
    return invalid("Data layanan terlalu besar.");
  }

  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > 16_384) {
      return invalid("Data layanan terlalu besar.");
    }
    raw = JSON.parse(text);
  } catch {
    return invalid("Format data tidak valid.");
  }

  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return invalid("Data layanan tidak valid.");
  }

  const data = raw as Record<string, unknown>;
  const id = data.id;
  if (requireId && (typeof id !== "string" || !/^[\da-f-]{36}$/i.test(id))) {
    return invalid("ID layanan tidak valid.");
  }

  const name = typeof data.name === "string" ? data.name.trim() : "";
  const summary = typeof data.summary === "string" ? data.summary.trim() : "";
  const icon =
    typeof data.icon === "string" ? sanitizeIconHtml(data.icon) : null;
  const metaTitle =
    typeof data.metaTitle === "string" && data.metaTitle.trim()
      ? data.metaTitle.trim()
      : name.slice(0, 60);
  const metaDescription =
    typeof data.metaDescription === "string" && data.metaDescription.trim()
      ? data.metaDescription.trim()
      : summary.slice(0, 155);
  const startingPrice =
    data.startingPrice === null ? null : data.startingPrice;
  const order = data.order;
  const active = data.active;

  if (!name || name.length > 100) {
    return invalid("Nama wajib diisi dan maksimal 100 karakter.");
  }
  if (!summary || summary.length > 1000) {
    return invalid("Deskripsi wajib diisi dan maksimal 1.000 karakter.");
  }
  if (!icon) {
    return invalid(
      "Ikon wajib diisi. Gunakan simbol maksimal 20 karakter atau HTML ikon maksimal 1.000 karakter.",
    );
  }
  if (
    startingPrice !== null &&
    (typeof startingPrice !== "number" ||
      !Number.isSafeInteger(startingPrice) ||
      startingPrice < 1 ||
      startingPrice > 2_147_483_647)
  ) {
    return invalid("Harga harus berupa bilangan bulat positif.");
  }
  if (
    typeof order !== "number" ||
    !Number.isInteger(order) ||
    order < 0 ||
    order > 99_999
  ) {
    return invalid("Urutan harus berupa bilangan bulat 0–99.999.");
  }
  if (typeof active !== "boolean") {
    return invalid("Status aktif tidak valid.");
  }
  if (metaTitle.length > 60) {
    return invalid("Judul SEO maksimal 60 karakter.");
  }
  if (metaDescription.length > 155) {
    return invalid("Deskripsi SEO maksimal 155 karakter.");
  }

  return {
    ok: true,
    value: {
      ...(requireId && typeof id === "string" ? { id } : {}),
      name,
      summary,
      icon,
      startingPrice,
      order,
      active,
      metaTitle,
      metaDescription,
    },
  };
}
