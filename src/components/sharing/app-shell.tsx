import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ArrowUpRight,
  ArrowDownLeft,
  History,
  Settings,
  ScanLine,
  Wifi,
  Bell,
  ChevronRight,
  Menu,
  X,
  HelpCircle,
  ShieldCheck,
  ArrowLeftRight,
  Check,
  Laptop,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useShare } from "./share-context";
const navigation = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/send", label: "Send files", icon: ArrowUpRight },
  { to: "/receive", label: "Receive files", icon: ArrowDownLeft },
  { to: "/history", label: "Transfer history", icon: History },
] as const;
export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <ScanLine size={24} strokeWidth={2.4} />
      </span>
      <span>
        Linkdrop<span className="text-primary">.</span>
      </span>
    </div>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { profile, history } = useShare();
  const [menu, setMenu] = useState(false);
  const [dialog, setDialog] = useState<"help" | "notifications" | null>(null);
  const page =
    pathname === "/qr"
      ? "Connect devices"
      : pathname === "/transfer"
        ? "File transfer"
        : pathname === "/settings"
          ? "Settings"
          : (navigation.find((item) => item.to === pathname)?.label ?? "Workspace");
  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return (
    <div className="app-shell">
      {menu && (
        <div className="mobile-backdrop" onClick={() => setMenu(false)} aria-hidden="true" />
      )}
      <aside className={`sidebar ${menu ? "open" : ""}`}>
        <Button
          variant="ghost"
          size="icon"
          className="mobile-close"
          aria-label="Close navigation"
          onClick={() => setMenu(false)}
        >
          <X />
        </Button>
        <Link to="/" onClick={() => setMenu(false)}>
          <Brand />
        </Link>
        <p className="brand-subtitle">QR-based file sharing</p>
        <p className="nav-caption">Workspace</p>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`nav-item ${pathname === item.to || (item.to === "/send" && (pathname === "/qr" || pathname === "/transfer")) ? "active" : ""}`}
              onClick={() => setMenu(false)}
            >
              <item.icon size={18} strokeWidth={1.8} />
              {item.label}
              {item.to === "/history" && <span className="nav-count">{history.length}</span>}
            </Link>
          ))}
          <div className="nav-divider" />
          <Link
            to="/settings"
            className={`nav-item ${pathname === "/settings" ? "active" : ""}`}
            onClick={() => setMenu(false)}
          >
            <Settings size={18} strokeWidth={1.8} />
            Settings
          </Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="device-status">
            <div className="device-status-top">
              <span className="connection-dot" />
              Your device is ready
            </div>
            <p>{profile.device}</p>
            <p>Demo workspace</p>
          </div>
          <Button variant="ghost" className="sidebar-help" onClick={() => setDialog("help")}>
            <HelpCircle size={16} />
            Help & information
            <ArrowUpRight className="ml-auto" size={13} />
          </Button>
        </div>
      </aside>
      <div className="app-body">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMenu(true)}
            >
              <Menu />
            </Button>
            <span className="breadcrumb-home">Workspace</span>
            <ChevronRight size={13} className="breadcrumb-arrow" />
            <strong>{page}</strong>
          </div>
          <div className="topbar-actions">
            <span className="network-pill">
              <Wifi size={12} />
              Local workspace
            </span>
            <span className="topbar-separator" />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              title="Notifications"
              onClick={() => setDialog("notifications")}
            >
              <Bell size={18} strokeWidth={1.7} />
            </Button>
            <Link to="/settings" className="profile-avatar" aria-label="Profile settings">
              {initials}
            </Link>
          </div>
        </header>
        <main className="main-content">
          {children}
          <footer className="workspace-footer">
            <span>
              <ShieldCheck size={12} />
              Your files stay yours. Always.
            </span>
            <span>Linkdrop · College project demonstration</span>
          </footer>
        </main>
      </div>
      <Dialog
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialog === "help" ? "About this workspace" : "Notifications"}
            </DialogTitle>
            <DialogDescription>
              {dialog === "help"
                ? "QR-Based Secure Multi-File Sharing Application"
                : "Your latest workspace activity"}
            </DialogDescription>
          </DialogHeader>
          {dialog === "help" ? (
            <div className="dialog-copy">
              <p>
                This is a frontend demonstration. You can select real files, generate a scannable QR
                code, and simulate a connection and transfer.
              </p>
              <p className="mt-4">
                Files are not transmitted, uploaded, or stored. Real device-to-device networking and
                encryption require a future connection service. Sample storage and earlier transfer
                records are illustrative.
              </p>
              <p className="mt-4">Changes in this workspace last until the page is refreshed.</p>
            </div>
          ) : (
            <div className="dialog-copy">
              {history
                .filter((item) => item.status === "completed")
                .slice(0, 3)
                .map((item) => (
                  <div key={item.id} className="flex items-start gap-3 py-3">
                    <Check size={17} className="text-success shrink-0" />
                    <div>
                      <strong className="text-foreground">{item.name}</strong>
                      <p>Transfer completed · {item.device}</p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
export function FlowSteps({ current }: { current: number }) {
  return (
    <div className="flow-steps" aria-label="Transfer steps">
      {["Select files", "Connect devices", "Transfer"].map((label, index) => (
        <div key={label} className="contents">
          {index > 0 && <span className="flow-step-line" />}
          <div className={`flow-step ${index + 1 === current ? "current" : ""}`}>
            <span>{index + 1 < current ? <Check size={12} /> : index + 1}</span>
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
export function PageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div className="progress-track">
      <progress max={100} value={value} aria-label={label} />
    </div>
  );
}
