const tones = {
  error: "border-red-300 bg-red-50 text-red-800",
  success: "border-emerald-300 bg-emerald-50 text-emerald-800",
  info: "border-line bg-mist text-ink",
};

export default function Notice({ tone = "info", children }) {
  if (!children) return null;
  return <div role={tone === "error" ? "alert" : "status"} className={`rounded-md border px-3 py-2 text-sm ${tones[tone]}`}>{children}</div>;
}
