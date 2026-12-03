import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState, type DragEvent } from "react";
import { Upload, Plus, X, QrCode, ArrowLeft, ShieldCheck, Files } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, FlowSteps } from "@/components/sharing/app-shell";
import { FileIcon } from "@/components/sharing/file-icon";
import { useShare } from "@/components/sharing/share-context";
import { formatSize, totalSize, pageHead, demoFiles } from "@/lib/sharing";
import { toast } from "sonner";
export const Route = createFileRoute("/send")({
  head: () =>
    pageHead(
      "Send files",
      "Select multiple images, documents, videos and audio files for your QR-based transfer.",
    ),
  component: Send,
});
function Send() {
  const { files, setFiles, newCode, setDirection } = useShare();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const addFiles = (selection: FileList | null) => {
    if (!selection) return;
    const added = Array.from(selection).map((file, index) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${index}`,
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
    }));
    setFiles((previous) => [
      ...previous,
      ...added.filter((file) => !previous.some((existing) => existing.id === file.id)),
    ]);
    toast.success(`${added.length} ${added.length === 1 ? "file" : "files"} selected`);
    if (input.current) input.current.value = "";
  };
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  };
  const generate = () => {
    if (!files.length) return;
    newCode();
    setDirection("sent");
    navigate({ to: "/qr" });
  };
  return (
    <div className="page-enter page-width">
      <PageHeading title="Send files" description="Pick your files. We’ll take it from here." />
      <FlowSteps current={1} />
      <div
        className={`upload-zone ${dragging ? "dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
      >
        <div className="upload-symbol">
          <Upload size={26} strokeWidth={1.7} />
        </div>
        <h2>Drop your files here</h2>
        <p>or choose a few from your device</p>
        <Button onClick={() => input.current?.click()}>
          <Plus size={16} />
          Browse files
        </Button>
        <input
          type="file"
          multiple
          ref={input}
          className="hidden"
          aria-label="Select files to send"
          onChange={(event) => addFiles(event.target.files)}
        />
        <p className="file-formats">Images, video, audio, PDF, DOCX, PPTX, and text</p>
      </div>
      <div className="file-list-heading">
        <h2>
          Selected files <span className="text-muted-foreground font-normal">({files.length})</span>
        </h2>
        {files.length ? (
          <Button variant="ghost" size="sm" onClick={() => setFiles([])}>
            Clear all
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => setFiles(demoFiles)}>
            <Files size={14} />
            Use sample files
          </Button>
        )}
      </div>
      {files.length ? (
        <div className="file-list">
          {files.map((file) => (
            <div className="file-row" key={file.id}>
              <FileIcon file={file} />
              <div className="file-details">
                <h3>{file.name}</h3>
                <p>
                  {formatSize(file.size)} · {file.name.split(".").pop()?.toUpperCase() || "FILE"}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${file.name}`}
                title="Remove file"
                onClick={() =>
                  setFiles((previous) => previous.filter((item) => item.id !== file.id))
                }
              >
                <X size={16} />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Files size={25} />
          <p>No files selected yet</p>
        </div>
      )}
      <div className="flow-actions">
        <Button variant="outline" asChild>
          <Link to="/">
            <ArrowLeft />
            Back
          </Link>
        </Button>
        <span>
          {files.length} {files.length === 1 ? "file" : "files"} · {formatSize(totalSize(files))}
        </span>
        <Button disabled={!files.length} onClick={generate}>
          <QrCode size={16} />
          Generate QR code
        </Button>
      </div>
      <div className="note-line">
        <ShieldCheck size={14} />
        Files stay on this device in demonstration mode.
      </div>
    </div>
  );
}
