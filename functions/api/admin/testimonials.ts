import { createCrud, type FieldSpec } from "../../_lib/cms";

const fields: FieldSpec[] = [
  { key: "name", column: "name", type: "string", max: 100, required: true, label: "Nama" },
  { key: "company", column: "company", type: "string", max: 100, required: true, label: "Perusahaan/instansi" },
  { key: "content", column: "content", type: "string", max: 600, required: true, label: "Isi testimoni" },
  { key: "order", column: "display_order", type: "order", label: "Urutan" },
  { key: "active", column: "active", type: "bool", label: "Status aktif" },
];

export const { onRequestGet, onRequestPost, onRequestPut, onRequestDelete } = createCrud("testimonials", fields);
