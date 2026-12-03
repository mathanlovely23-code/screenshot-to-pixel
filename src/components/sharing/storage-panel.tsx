import { HardDrive, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
export function StoragePanel({ compact = false }: { compact?: boolean }) {
  return (
    <section className={`storage-panel ${compact ? "storage-wide" : ""}`}>
      <div className="section-heading">
        <h2>Device storage</h2>
        <HardDrive size={18} className="text-muted-foreground" />
      </div>
      <div className="storage-visual">
        <svg
          className="storage-ring"
          viewBox="0 0 160 160"
          aria-label="38 percent of sample device storage used"
        >
          <circle className="ring-track" cx="80" cy="80" r="67" />
          <circle
            className="ring-fill"
            cx="80"
            cy="80"
            r="67"
            pathLength="100"
            strokeDasharray="38 100"
          />
          <text x="80" y="77" className="ring-value">
            38%
          </text>
          <text x="80" y="100" className="ring-label">
            used storage
          </text>
        </svg>
      </div>
      <div className="storage-legend">
        <div>
          <span>
            <i className="legend-used" />
            Used
          </span>
          <strong>48.6 GB</strong>
        </div>
        <div>
          <span>
            <i className="legend-free" />
            Available
          </span>
          <strong>79.4 GB</strong>
        </div>
      </div>
      <div className="storage-bottom">
        <span>128 GB total · Sample device</span>
        <Button variant="ghost" size="icon" asChild>
          <Link to="/settings" aria-label="View storage settings">
            <ArrowUpRight size={17} />
          </Link>
        </Button>
      </div>
    </section>
  );
}
