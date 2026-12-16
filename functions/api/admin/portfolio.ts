import { createCrud, type FieldSpec } from "../../_lib/cms";

const fields: FieldSpec[] = [
  { key: "title", column: "title", type: "string", max: 120, required: true, label: "Judul proyek" },
  { key: "category", column: "category", type: "string", max: 60, required: true, label: "Kategori" },
  { key: "description", column: "description", type: "string", max: 600, required: true, label: "Deskripsi" },
  { key: "imageUrl", column: "image_url", type: "url", label: "URL gambar" },
  { key: "demoUrl", column: "demo_url", type: "url", label: "URL demo" },
  { key: "order", column: "display_order", type: "order", label: "Urutan" },
  { key: "active", column: "active", type: "bool", label: "Status aktif" },
];

export const { onRequestGet, onRequestPost, onRequestPut, onRequestDelete } = createCrud("portfolio", fields);
