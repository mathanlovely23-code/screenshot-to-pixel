import { describe, expect, it } from "vitest";
import {
  filterHistory,
  formatSize,
  isValidCode,
  normalizeCode,
  totalSize,
  sampleHistory,
} from "@/lib/sharing";
describe("Multi-file sharing", () => {
  it("totals multiple selected files", () => {
    expect(
      totalSize([
        { id: "1", name: "a.pdf", size: 1200, type: "application/pdf" },
        { id: "2", name: "b.txt", size: 800, type: "text/plain" },
      ]),
    ).toBe(2000);
  });
  it("formats empty and megabyte file sizes", () => {
    expect(formatSize(0)).toBe("0 B");
    expect(formatSize(4_800_000)).toBe("4.8 MB");
  });
  it("accepts a six-character QR or manual code and rejects malformed codes", () => {
    expect(isValidCode("ABC-123")).toBe(true);
    expect(normalizeCode("linkdrop:abc123")).toBe("ABC123");
    expect(isValidCode("AB12")).toBe(false);
    expect(isValidCode("ABC!23")).toBe(false);
  });
  it("filters sent history independently of received history", () => {
    const records = filterHistory(sampleHistory, "", "sent", "all");
    expect(records).toHaveLength(3);
    expect(records.every((record) => record.direction === "sent")).toBe(true);
  });
  it("combines filename search with completed status", () => {
    expect(
      filterHistory(sampleHistory, "guidelines", "sent", "completed").map((record) => record.id),
    ).toEqual(["h1"]);
    expect(filterHistory(sampleHistory, "presentation", "sent", "completed")).toHaveLength(0);
  });
});
import { parseQrPayload } from "@/lib/sharing";
describe("QR validation", () => {
  it("accepts app QR codes", () => {
    expect(parseQrPayload("linkdrop:ld8k2x")).toEqual({ status: "valid", code: "LD8K2X" });
  });
  it("rejects QR codes from other sources", () => {
    expect(parseQrPayload("https://example.com").status).toBe("invalid");
    expect(parseQrPayload("ABC123").status).toBe("invalid");
    expect(parseQrPayload("linkdrop:AB12").status).toBe("invalid");
  });
  it("treats empty codes as unreadable", () => {
    expect(parseQrPayload("   ").status).toBe("unreadable");
  });
});
