export type ShareFile = { id: string; name: string; size: number; type: string };
export type TransferRecord = {
  id: string;
  name: string;
  size: number;
  type: string;
  direction: "sent" | "received";
  device: string;
  date: string;
  status: "completed" | "cancelled";
};
export const demoFiles: ShareFile[] = [
  { id: "demo-1", name: "Brand guidelines.pdf", size: 4_800_000, type: "application/pdf" },
  { id: "demo-2", name: "Workspace photo.jpg", size: 2_400_000, type: "image/jpeg" },
  {
    id: "demo-3",
    name: "Project presentation.pptx",
    size: 8_200_000,
    type: "application/presentation",
  },
];
export const sampleHistory: TransferRecord[] = [
  {
    id: "h1",
    name: "Brand guidelines.pdf",
    size: 4_800_000,
    type: "application/pdf",
    direction: "sent",
    device: "MacBook Air",
    date: "2026-12-03T07:30:00",
    status: "completed",
  },
  {
    id: "h2",
    name: "Product showcase.mp4",
    size: 128_600_000,
    type: "video/mp4",
    direction: "received",
    device: "iPhone 15",
    date: "2026-12-03T06:45:00",
    status: "completed",
  },
  {
    id: "h3",
    name: "Workspace photo.jpg",
    size: 2_400_000,
    type: "image/jpeg",
    direction: "sent",
    device: "MacBook Air",
    date: "2026-12-02T16:20:00",
    status: "completed",
  },
  {
    id: "h4",
    name: "Project proposal.docx",
    size: 1_200_000,
    type: "application/document",
    direction: "received",
    device: "Pixel 8",
    date: "2026-12-02T14:10:00",
    status: "completed",
  },
  {
    id: "h5",
    name: "Team presentation.pptx",
    size: 18_400_000,
    type: "application/presentation",
    direction: "sent",
    device: "Windows PC",
    date: "2026-12-01T10:15:00",
    status: "cancelled",
  },
  {
    id: "h6",
    name: "Morning playlist.mp3",
    size: 12_600_000,
    type: "audio/mpeg",
    direction: "received",
    device: "iPhone 15",
    date: "2026-11-30T09:35:00",
    status: "completed",
  },
];
export function formatSize(bytes: number) {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1000)), units.length - 1);
  return `${(bytes / 1000 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index] ?? "B"}`;
}
export function totalSize(files: ShareFile[]) {
  return files.reduce((sum, file) => sum + file.size, 0);
}
export function normalizeCode(value: string) {
  return value
    .replace(/^linkdrop:/i, "")
    .replace(/[\s-]/g, "")
    .toUpperCase();
}
export function isValidCode(value: string) {
  return /^[A-Z0-9]{6}$/.test(normalizeCode(value));
}
export function filterHistory(
  records: TransferRecord[],
  search: string,
  direction: string,
  status: string,
) {
  return records.filter(
    (record) =>
      `${record.name} ${record.device}`.toLowerCase().includes(search.toLowerCase()) &&
      (direction === "all" || record.direction === direction) &&
      (status === "all" || record.status === status),
  );
}
export function fileCategory(file: ShareFile) {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  if (file.name.endsWith(".pdf")) return "pdf";
  return "document";
}
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · Linkdrop` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · Linkdrop` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
export type QrScanResult =
  | { status: "valid"; code: string }
  | { status: "invalid" }
  | { status: "unreadable" };
/** Only "linkdrop:" + six letters/digits, as shown on the QR page, belongs to this app. */
export function parseQrPayload(text: string | null | undefined): QrScanResult {
  const value = (text ?? "").trim();
  if (!value) return { status: "unreadable" };
  const match = /^linkdrop:([A-Za-z0-9]{6})$/i.exec(value);
  if (!match?.[1]) return { status: "invalid" };
  return { status: "valid", code: match[1].toUpperCase() };
}
