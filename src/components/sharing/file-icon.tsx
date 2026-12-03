import { FileText, Image, Film, Music, File } from "lucide-react";
import { fileCategory, type ShareFile } from "@/lib/sharing";
export function FileIcon({ file, small = false }: { file: ShareFile; small?: boolean }) {
  const category = fileCategory(file);
  const Icon =
    category === "image"
      ? Image
      : category === "video"
        ? Film
        : category === "audio"
          ? Music
          : category === "pdf"
            ? FileText
            : File;
  return (
    <span className={`file-icon file-icon-${category} ${small ? "file-icon-small" : ""}`}>
      <Icon size={small ? 19 : 23} strokeWidth={1.7} />
    </span>
  );
}
