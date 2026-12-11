import React from "react";

export function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export function StatusBadge({ status }) {
  if (!status || status === "No analysis yet") {
    return <span className="badge none">No analysis yet</span>;
  }
  const cls = status === "Normal" ? "normal" : "warning";
  return <span className={`badge ${cls}`}>{status}</span>;
}

export function EmptyState({ title, children }) {
  return <div className="empty"><h3>{title}</h3><p>{children}</p></div>;
}

export function Alert({ kind = "error", hidden = false, children }) {
  return <div className={`alert ${kind}${hidden ? " hidden" : ""}`}>{children}</div>;
}
