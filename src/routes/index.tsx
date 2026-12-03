import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  ArrowLeftRight,
  CalendarDays,
  Files,
  HardDrive,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/sharing/app-shell";
import { DeviceArt } from "@/components/sharing/device-art";
import { StoragePanel } from "@/components/sharing/storage-panel";
import { TransferTable } from "@/components/sharing/transfer-table";
import { useShare } from "@/components/sharing/share-context";
import { formatSize, pageHead } from "@/lib/sharing";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Dashboard",
      "Your Linkdrop workspace. Send and receive multiple files with QR-based device connections.",
    ),
  component: Dashboard,
});
function Dashboard() {
  const { profile, history } = useShare();
  const sent = history.filter((item) => item.direction === "sent");
  const received = history.filter((item) => item.direction === "received");
  const transferred = history
    .filter((item) => item.status === "completed")
    .reduce((sum, file) => sum + file.size, 0);
  const stats = [
    {
      label: "Total transfers",
      value: history.length.toString(),
      note: "Your workspace activity",
      icon: ArrowLeftRight,
      tone: "",
    },
    {
      label: "Files sent",
      value: sent.length.toString(),
      note: "Outgoing files",
      icon: ArrowUpRight,
      tone: "",
    },
    {
      label: "Files received",
      value: received.length.toString(),
      note: "Incoming files",
      icon: ArrowDownLeft,
      tone: "violet",
    },
    {
      label: "Data transferred",
      value: formatSize(transferred),
      note: "Completed transfers",
      icon: HardDrive,
      tone: "green",
    },
  ];
  return (
    <div className="page-enter">
      <PageHeading
        title={`Welcome back, ${profile.name.split(" ")[0] || "Alex"} 👋`}
        description="A little less waiting. A lot more sharing."
        action={
          <span className="page-date">
            <CalendarDays size={14} />
            Thursday, December 3, 2026
          </span>
        }
      />
      <div className="action-grid">
        <section className="action-card">
          <div className="action-icon">
            <ArrowUpRight size={22} />
          </div>
          <h2>Send files</h2>
          <p>
            Good things are meant to be shared.
            <br />
            Send them to a nearby device.
          </p>
          <Button asChild className="action-button">
            <Link to="/send">
              Send files
              <ArrowRight size={14} />
            </Link>
          </Button>
          <DeviceArt />
        </section>
        <section className="action-card receive-card">
          <div className="action-icon">
            <ArrowDownLeft size={22} />
          </div>
          <h2>Receive files</h2>
          <p>
            Something coming your way?
            <br />
            Connect with a QR code.
          </p>
          <Button asChild variant="receive" className="action-button">
            <Link to="/receive">
              Receive files
              <ArrowRight size={14} />
            </Link>
          </Button>
          <DeviceArt receive />
        </section>
      </div>
      <div className="stats-grid">
        {stats.map((stat) => (
          <section className="stat-card" key={stat.label}>
            <div>
              <h2 className="stat-label">{stat.label}</h2>
              <strong className="stat-value">{stat.value}</strong>
              <span className="stat-note">{stat.note}</span>
            </div>
            <span className={`stat-icon ${stat.tone}`}>
              <stat.icon size={17} strokeWidth={1.7} />
            </span>
          </section>
        ))}
      </div>
      <div className="dashboard-bottom">
        <section>
          <div className="section-heading">
            <div>
              <h2>Recent transfers</h2>
              <p>A quick look at your latest activity</p>
            </div>
            <Link className="section-link" to="/history">
              View all
              <ArrowRight size={12} />
            </Link>
          </div>
          <TransferTable records={history.slice(0, 4)} />
          <div className="note-line">
            <ShieldCheck size={12} />
            Sample activity · New demo transfers appear here
          </div>
        </section>
        <StoragePanel />
      </div>
    </div>
  );
}
