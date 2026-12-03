import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Pause,
  Play,
  X,
  Check,
  ArrowRight,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { PageHeading, FlowSteps, ProgressBar } from "@/components/sharing/app-shell";
import { FileIcon } from "@/components/sharing/file-icon";
import { useShare } from "@/components/sharing/share-context";
import { pageHead, formatSize, totalSize } from "@/lib/sharing";
import { toast } from "sonner";
export const Route = createFileRoute("/transfer")({
  head: () =>
    pageHead(
      "File transfer",
      "Monitor individual file progress, pause, resume, or cancel a demonstration transfer.",
    ),
  component: Transfer,
});
function Transfer() {
  const { files, direction, addHistory } = useShare();
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const recorded = useRef(false);
  const completed = progress >= 100;
  useEffect(() => {
    if (paused || cancelled || completed || !files.length) return;
    const timer = window.setInterval(() => setProgress((value) => Math.min(100, value + 2)), 300);
    return () => window.clearInterval(timer);
  }, [paused, cancelled, completed, files.length]);
  useEffect(() => {
    if (completed && !recorded.current) {
      recorded.current = true;
      addHistory(files, "completed");
      toast.success("Demo transfer completed", {
        description: `${files.length} files added to your transfer history`,
      });
    }
  }, [completed, files, addHistory]);
  const cancel = () => {
    setCancelled(true);
    setConfirm(false);
    if (!recorded.current) {
      recorded.current = true;
      addHistory(files, "cancelled");
    }
    toast("Demo transfer cancelled");
  };
  if (!files.length)
    return (
      <div className="page-width page-enter">
        <PageHeading title="File transfer" description="Everything in its own time." />
        <div className="empty-state">
          <ArrowUpRight size={32} />
          <h3>No active transfer</h3>
          <Button asChild>
            <Link to="/send">
              Select files
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    );
  const size = totalSize(files);
  return (
    <div className="page-width page-enter">
      <PageHeading
        title={
          completed ? "All files, all set." : cancelled ? "Transfer cancelled" : "File transfer"
        }
        description={
          completed
            ? "Your demo transfer is complete."
            : cancelled
              ? "Your files are still safe on your device."
              : "A connection made. Your files are on their way in this demo."
        }
      />
      <FlowSteps current={3} />
      {completed && (
        <div className="completion-banner">
          <span className="completion-icon">
            <Check size={32} />
          </span>
          <h2>Transfer completed</h2>
          <p>
            {files.length} files · {formatSize(size)} ·{" "}
            {direction === "sent" ? "Sent to" : "Received from"} demo device
          </p>
        </div>
      )}
      <section className="transfer-summary">
        <div className="transfer-title">
          <div>
            <h2 className="flex items-center gap-2">
              {direction === "sent" ? (
                <ArrowUpRight size={18} className="text-primary" />
              ) : (
                <ArrowDownLeft size={18} className="text-violet" />
              )}
              {completed
                ? "Completed"
                : cancelled
                  ? "Cancelled"
                  : paused
                    ? "Transfer paused"
                    : direction === "sent"
                      ? "Sending to demo receiver"
                      : "Receiving from demo sender"}
            </h2>
            <p className="text-[11px] text-muted-foreground mt-2">
              {files.length} files · Simulated local connection
            </p>
          </div>
          <strong>{progress}%</strong>
        </div>
        <ProgressBar value={progress} label="Overall transfer progress" />
        <div className="transfer-meta">
          <span>
            {formatSize((size * progress) / 100)} of {formatSize(size)}
          </span>
          <span>
            {completed ? "Complete" : paused || cancelled ? "0 MB/s" : `${formatSize(size / 15)}/s`}{" "}
            {!completed && !cancelled && `· ${Math.ceil((100 - progress) * 0.15)}s remaining`}
          </span>
        </div>
      </section>
      <div className="file-list-heading">
        <h2>Transfer details</h2>
        <span className="text-[10px] text-muted-foreground">{files.length} files</span>
      </div>
      <div className="file-list">
        {files.map((file, index) => {
          const fileProgress = Math.max(0, Math.min(100, progress * files.length - index * 100));
          return (
            <div className="file-row" key={file.id}>
              <FileIcon file={file} />
              <div className="file-details">
                <h3>{file.name}</h3>
                <p>
                  {formatSize(file.size)} ·{" "}
                  {fileProgress === 100
                    ? "Completed"
                    : cancelled
                      ? "Cancelled"
                      : fileProgress === 0
                        ? "Queued"
                        : paused
                          ? "Paused"
                          : "Transferring"}
                </p>
              </div>
              <div className="transfer-file-progress">
                <span>{fileProgress}%</span>
                <ProgressBar value={fileProgress} label={`${file.name} progress`} />
              </div>
              {fileProgress === 100 && <Check size={17} className="text-success" />}
            </div>
          );
        })}
      </div>
      <div className="flow-actions">
        {completed || cancelled ? (
          <>
            <Button variant="outline" asChild>
              <Link to="/send">
                Send more files
                <ArrowUpRight />
              </Link>
            </Button>
            <Button asChild>
              <Link to="/history">
                View transfer history
                <ArrowRight />
              </Link>
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={() => setConfirm(true)}>
              <X size={16} />
              Cancel transfer
            </Button>
            <Button onClick={() => setPaused((value) => !value)}>
              {paused ? <Play size={16} /> : <Pause size={16} />}
              {paused ? "Resume transfer" : "Pause transfer"}
            </Button>
          </>
        )}
      </div>
      <div className="note-line">
        <ShieldCheck size={14} />
        Demo mode · No files are transmitted or downloaded.
      </div>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this transfer?</DialogTitle>
            <DialogDescription>
              The demo will stop and this transfer will be marked cancelled in your history.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 mt-3">
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Keep transferring
            </Button>
            <Button variant="destructive" onClick={cancel}>
              Cancel transfer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
