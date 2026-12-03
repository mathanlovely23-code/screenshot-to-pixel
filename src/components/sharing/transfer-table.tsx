import { ArrowUpRight, ArrowDownLeft, Check, Ban } from "lucide-react";
import { FileIcon } from "./file-icon";
import { formatSize, type TransferRecord } from "@/lib/sharing";
export function TransferTable({ records }: { records: TransferRecord[] }) {
  return (
    <div className="table-scroll">
      <table className="transfer-table">
        <thead>
          <tr>
            <th>File name</th>
            <th>Transfer</th>
            <th>Size</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td>
                <div className="file-cell">
                  <FileIcon file={record} small />
                  <div>
                    <span className="file-name">{record.name}</span>
                    <span className="file-device">{record.device}</span>
                  </div>
                </div>
              </td>
              <td>
                <span className={`direction direction-${record.direction}`}>
                  {record.direction === "sent" ? (
                    <ArrowUpRight size={14} />
                  ) : (
                    <ArrowDownLeft size={14} />
                  )}
                  {record.direction === "sent" ? "Sent" : "Received"}
                </span>
              </td>
              <td className="tabular-nums">{formatSize(record.size)}</td>
              <td>
                {new Date(record.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </td>
              <td>
                <span className={`status status-${record.status}`}>
                  {record.status === "completed" ? <Check size={12} /> : <Ban size={12} />}
                  {record.status === "completed" ? "Completed" : "Cancelled"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {records.length === 0 && (
        <div className="empty-state">
          <FileTextPlaceholder />
          <h3>No transfers found</h3>
          <p>Try another search or filter.</p>
        </div>
      )}
    </div>
  );
}
function FileTextPlaceholder() {
  return <Ban size={28} />;
}
