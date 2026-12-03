import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { Copy, X, ArrowRight, ShieldCheck, QrCode, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlowSteps, PageHeading } from "@/components/sharing/app-shell";
import { useShare } from "@/components/sharing/share-context";
import { pageHead, totalSize, formatSize } from "@/lib/sharing";
import { toast } from "sonner";
export const Route = createFileRoute("/qr")({
  head: () =>
    pageHead(
      "Connect devices",
      "Generate a unique QR code and connection code for your selected files.",
    ),
  component: QRConnection,
});
function QRConnection() {
  const { files, code, newCode, setDirection } = useShare();
  const navigate = useNavigate();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Connection code copied");
    } catch {
      toast.error("Clipboard unavailable. Select and copy the code manually.");
    }
  };
  if (!files.length)
    return (
      <div className="page-enter page-width">
        <PageHeading
          title="Connect devices"
          description="Your next transfer starts with a few files."
        />
        <div className="empty-state">
          <QrCode size={35} />
          <h3>No files selected</h3>
          <Button asChild>
            <Link to="/send">
              Choose files
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    );
  return (
    <div className="page-enter page-width">
      <PageHeading title="Connect devices" description="One code. A new connection." />
      <FlowSteps current={2} />
      <div className="connection-layout">
        <section className="qr-tool">
          <h2>Scan to connect</h2>
          <div className="qr-canvas">
            <QRCodeSVG
              value={`linkdrop:${code}`}
              size={196}
              level="M"
              title={`Connection code ${code}`}
            />
          </div>
          <span className="text-muted-foreground text-[10px]">Or use this connection code</span>
          <div className="connection-code">
            <strong>
              {code.slice(0, 3)}-{code.slice(3)}
            </strong>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Copy connection code"
              title="Copy connection code"
              onClick={copy}
            >
              <Copy size={16} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Regenerate connection code"
              title="Regenerate code"
              onClick={newCode}
            >
              <RefreshCw size={15} />
            </Button>
          </div>
          <div className="waiting-status">
            <span className="waiting-dot" />
            Waiting for a device
          </div>
        </section>
        <section className="connection-info">
          <h2>Ready when they are.</h2>
          <div className="instruction-row">
            <span>1</span>
            <div>
              <h3>Open Linkdrop on the other device</h3>
              <p>Choose Receive files to open the scanner.</p>
            </div>
          </div>
          <div className="instruction-row">
            <span>2</span>
            <div>
              <h3>Scan the QR code</h3>
              <p>Or enter the six-character connection code.</p>
            </div>
          </div>
          <div className="instruction-row">
            <span>3</span>
            <div>
              <h3>Accept your files</h3>
              <p>
                {files.length} files · {formatSize(totalSize(files))} ready to share.
              </p>
            </div>
          </div>
          <p className="demo-note">
            Demo mode: device connections and file transfers are simulated. No files leave your
            device.
          </p>
          <Button
            onClick={() => {
              setDirection("sent");
              navigate({ to: "/transfer" });
            }}
          >
            Simulate connection
            <ArrowRight size={16} />
          </Button>
        </section>
      </div>
      <div className="flow-actions">
        <Button variant="outline" asChild>
          <Link to="/send">
            <X size={15} />
            Cancel connection
          </Link>
        </Button>
        <span className="flex items-center gap-2">
          <ShieldCheck size={14} />
          Session-only connection code
        </span>
      </div>
    </div>
  );
}
