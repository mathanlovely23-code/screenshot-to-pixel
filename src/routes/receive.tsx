import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Camera, ScanLine, ArrowRight, Check, X, ShieldCheck, CircleCheck, CircleX, ScanSearch, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { PageHeading } from "@/components/sharing/app-shell";
import { FileIcon } from "@/components/sharing/file-icon";
import { useShare } from "@/components/sharing/share-context";
import {
  demoFiles,
  isValidCode,
  normalizeCode,
  totalSize,
  formatSize,
  pageHead,
  parseQrPayload,
} from "@/lib/sharing";
export const Route = createFileRoute("/receive")({
  head: () =>
    pageHead(
      "Receive files",
      "Scan a sender’s QR code or enter a connection code to receive files.",
    ),
  component: Receive,
});
function Receive() {
  const { code, files, setFiles, setDirection } = useShare();
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [incoming, setIncoming] = useState(false);
  const [camera, setCamera] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [scanStatus, setScanStatus] = useState<"valid" | "invalid" | "unreadable" | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stopScanner = useRef<(() => void) | null>(null);
  const incomingFiles = files.length ? files : demoFiles;
  const connect = (value: string) => {
    if (!isValidCode(value)) {
      setError("Enter a valid six-character connection code.");
      return;
    }
    if (normalizeCode(value) !== code && normalizeCode(value) !== "DEMO01") {
      setError("No demo session found. Use the sender’s current code or DEMO01.");
      return;
    }
    setError("");
    setCamera(false);
    setIncoming(true);
  };
  useEffect(() => {
    if (!camera) return;
    let cancelled = false;
    async function start() {
      try {
        const { BrowserQRCodeReader } = await import("@zxing/browser");
        if (cancelled || !video.current) return;
        const reader = new BrowserQRCodeReader();
        const controls = await reader.decodeFromVideoDevice(
          undefined,
          video.current,
          (result, _error, scannerControls) => {
            if (cancelled) return;
            const unreadable =
              !result && (_error?.name === "ChecksumException" || _error?.name === "FormatException");
            if (!result && !unreadable) return;
            scannerControls.stop();
            const parsed = unreadable ? { status: "unreadable" as const } : parseQrPayload(result?.getText());
            setScanStatus(parsed.status);
            if (parsed.status === "valid") {
              window.setTimeout(() => {
                if (cancelled) return;
                setScanStatus(null);
                connect(parsed.code);
              }, 1200);
            }
          },
        );
        if (cancelled) controls.stop();
        else stopScanner.current = () => controls.stop();
      } catch {
        if (!cancelled) {
          setCamera(false);
          setCameraError(
            "Camera unavailable or permission denied. You can use a connection code instead.",
          );
        }
      }
    }
    start();
    return () => {
      cancelled = true;
      stopScanner.current?.();
      stopScanner.current = null;
    };
  }, [camera, code]);
  const retryScan = () => {
    setScanStatus(null);
    setCamera(false);
    window.setTimeout(() => setCamera(true), 0);
  };
  return (
    <div className="page-enter page-width">
      <PageHeading title="Receive files" description="Make room for something good." />
      <div className="receive-layout">
        <section>
          <div className="scanner">
            {camera && (
              <video ref={video} autoPlay muted playsInline aria-label="QR scanner camera" />
            )}
            {scanStatus && (
              <div
                className={`scan-status ${scanStatus === "valid" ? "is-success" : "is-error"}`}
                role={scanStatus === "valid" ? "status" : "alert"}
              >
                <span className="scan-status-icon">
                  {scanStatus === "valid" ? (
                    <CircleCheck size={30} />
                  ) : scanStatus === "invalid" ? (
                    <CircleX size={30} />
                  ) : (
                    <ScanSearch size={30} />
                  )}
                </span>
                <h3>
                  {scanStatus === "valid"
                    ? "Valid QR Code"
                    : scanStatus === "invalid"
                      ? "Invalid QR Code"
                      : "Unable to Read QR Code"}
                </h3>
                <p>
                  {scanStatus === "valid"
                    ? "Connecting to the device…"
                    : scanStatus === "invalid"
                      ? "This QR code is not valid. Please scan a valid QR code from our application."
                      : "The QR code could not be read. Hold it steady in good light and try again."}
                </p>
                {scanStatus !== "valid" && (
                  <Button variant="destructive" onClick={retryScan}>
                    <RotateCcw size={16} />
                    {scanStatus === "invalid" ? "Try Again" : "Retry"}
                  </Button>
                )}
              </div>
            )}
            <div className="scanner-frame">
              <ScanLine size={54} strokeWidth={1.2} />
            </div>
            <Button
              className="scanner-button"
              variant={camera ? "secondary" : "default"}
              onClick={() => {
                setCameraError("");
                setScanStatus(null);
                setCamera((previous) => !previous);
              }}
            >
              <Camera size={16} />
              {camera ? "Stop camera" : "Open camera"}
            </Button>
            <span className="scanner-caption">
              {camera
                ? "Place the sender’s QR code inside the frame"
                : "Camera access is only used for QR scanning"}
            </span>
          </div>
          {cameraError && (
            <p className="input-error" role="alert">
              {cameraError}
            </p>
          )}
        </section>
        <section className="manual-connect">
          <h2>Have a connection code?</h2>
          <p>Enter the code from the sender’s screen to connect to their session.</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              connect(input);
            }}
          >
            <label htmlFor="connection-code" className="field-label">
              Connection code
            </label>
            <input
              id="connection-code"
              className="text-input code-input"
              placeholder="ABC-123"
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                setError("");
              }}
              autoComplete="off"
              maxLength={16}
            />
            {error && (
              <div className="input-error" role="alert">
                {error}
              </div>
            )}
            <Button type="submit" className="w-full mt-4">
              Connect to device
              <ArrowRight size={16} />
            </Button>
          </form>
          <div className="demo-note">
            Demo workspace · Connections are simulated.
            <br />
            Use DEMO01 to preview an incoming transfer.
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setInput("DEMO01");
              connect("DEMO01");
            }}
          >
            Try demo connection
            <ArrowRight size={15} />
          </Button>
        </section>
      </div>
      <div className="note-line">
        <ShieldCheck size={14} />
        You decide which incoming transfers to accept.
      </div>
      <Dialog open={incoming} onOpenChange={setIncoming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Incoming demo transfer</DialogTitle>
            <DialogDescription>
              Demo sender wants to share {incomingFiles.length} files ·{" "}
              {formatSize(totalSize(incomingFiles))}
            </DialogDescription>
          </DialogHeader>
          <div className="incoming-files">
            {incomingFiles.map((file) => (
              <div key={file.id} className="incoming-file">
                <FileIcon file={file} small />
                <div className="file-details">
                  <h3>{file.name}</h3>
                  <p>{formatSize(file.size)}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="dialog-copy">This preview does not transmit or download files.</p>
          <div className="flex justify-end gap-3 mt-3">
            <Button variant="outline" onClick={() => setIncoming(false)}>
              <X />
              Reject
            </Button>
            <Button
              onClick={() => {
                setFiles(incomingFiles);
                setDirection("received");
                setIncoming(false);
                navigate({ to: "/transfer" });
              }}
            >
              <Check />
              Accept files
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
