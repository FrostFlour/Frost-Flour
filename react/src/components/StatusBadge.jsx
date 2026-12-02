import "./StatusBadge.css";

const LABELS = {
  PENDING: "Pending",
  PAID: "Paid",
  IN_PREPARATION: "In Preparation",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  FAILED: "Failed",
};

export default function StatusBadge({ status }) {
  const normalized = String(status || "PENDING").toUpperCase();
  const className = `status-badge status-${normalized.toLowerCase()}`;
  return <span className={className}>{LABELS[normalized] || normalized}</span>;
}