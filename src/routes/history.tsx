import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, ArrowUpRight, ArrowDownLeft, ArrowLeftRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/sharing/app-shell";
import { TransferTable } from "@/components/sharing/transfer-table";
import { useShare } from "@/components/sharing/share-context";
import { filterHistory, pageHead } from "@/lib/sharing";
export const Route = createFileRoute("/history")({
  head: () =>
    pageHead(
      "Transfer history",
      "Search and filter your sent and received files and review transfer status.",
    ),
  component: HistoryPage,
});
function HistoryPage() {
  const { history } = useShare();
  const [search, setSearch] = useState("");
  const [direction, setDirection] = useState("all");
  const [status, setStatus] = useState("all");
  const filtered = filterHistory(history, search, direction, status);
  return (
    <div className="page-enter">
      <PageHeading
        title="Transfer history"
        description="Every file. Every connection. In one place."
        action={
          <Button size="sm" asChild>
            <Link to="/send">
              <Plus size={14} />
              New transfer
            </Link>
          </Button>
        }
      />
      <div className="history-toolbar">
        <div className="segmented" aria-label="Transfer direction">
          {[
            { value: "all", label: "All transfers", icon: ArrowLeftRight },
            { value: "sent", label: "Sent", icon: ArrowUpRight },
            { value: "received", label: "Received", icon: ArrowDownLeft },
          ].map((tab) => (
            <Button
              key={tab.value}
              variant="ghost"
              size="sm"
              aria-pressed={direction === tab.value}
              className={direction === tab.value ? "selected" : ""}
              onClick={() => setDirection(tab.value)}
            >
              <tab.icon size={14} />
              {tab.label}
            </Button>
          ))}
        </div>
        <div className="flex gap-3 flex-1 justify-end">
          <div className="history-search">
            <Search size={15} />
            <input
              aria-label="Search transfers"
              className="text-input"
              placeholder="Search files or devices..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            aria-label="Filter transfer status"
            className="filter-select"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
      <TransferTable records={filtered} />
      <div className="flex justify-between gap-3 mt-4 text-[10px] text-muted-foreground">
        <span>
          Showing {filtered.length} of {history.length} transfers
        </span>
        <span>Sample & demo activity</span>
      </div>
    </div>
  );
}
