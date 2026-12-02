const styles = {
  Pending: "bg-amber-100 text-amber-900",
  Approved: "bg-emerald-100 text-emerald-900",
  Declined: "bg-red-100 text-red-900",
  Cancelled: "bg-slate-200 text-slate-700",
};

export default function StatusBadge({ status }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status] || ""}`}>{status}</span>;
}
