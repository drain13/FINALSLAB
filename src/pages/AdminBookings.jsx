import { useEffect, useState } from "react";
import { useDataStore } from "../store/dataStore";
import { errMsg, fmtDate, isAvailable, peso } from "../lib/helpers";
import StatusBadge from "../components/StatusBadge";
import Notice from "../components/Notice";

const tabs = ["Pending", "Approved", "Declined", "Cancelled", "All"];

export default function AdminBookings() {
  const { bookings, fetchBookings, updateBooking } = useDataStore();
  const [tab, setTab] = useState("Pending");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    fetchBookings().catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [fetchBookings]);

  const sorted = [...bookings].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  const shown = tab === "All" ? sorted : sorted.filter((b) => b.status === tab);
  const count = (t) => (t === "All" ? bookings.length : bookings.filter((b) => b.status === t).length);

  const decide = async (b, approve) => {
    setError("");
    setBusy(b.id);
    try {
      if (approve) {
        const latest = await fetchBookings();
        if (!isAvailable(latest, b.roomId, b.checkIn, b.checkOut, b.id)) {
          setError(`Cannot approve: ${b.roomName} is already approved for overlapping dates. Decline this request instead.`);
          return;
        }
        await updateBooking({ ...b, status: "Approved" });
      } else {
        if (!window.confirm(`Decline ${b.guestName}'s request? The payment will be refunded.`)) return;
        await updateBooking({ ...b, status: "Declined", paymentStatus: "Refunded" });
      }
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Booking requests</h1>
      <div className="mt-4 space-y-3"><Notice tone="error">{error}</Notice></div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}
            className={`rounded-full border px-3 py-1 text-sm ${tab === t ? "border-sea bg-sea text-white" : "border-line hover:bg-mist"}`}>{t} ({count(t)})</button>
        ))}
      </div>

      {loading && <p className="mt-6 text-sm text-ink/60">Loading bookings…</p>}
      {!loading && shown.length === 0 && <p className="mt-6 text-sm text-ink/60">No {tab === "All" ? "" : tab.toLowerCase() + " "}bookings.</p>}

      <ul className="mt-6 space-y-4">
        {shown.map((b) => (
          <li key={b.id} className="card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold">{b.roomName}</h2>
                <p className="text-sm">{b.guestName} · {b.guestEmail}</p>
              </div>
              <StatusBadge status={b.status} />
            </div>
            <p className="mt-2 text-sm text-ink/75">
              {fmtDate(b.checkIn)} to {fmtDate(b.checkOut)} · {b.nights} night{b.nights === 1 ? "" : "s"} · {b.guests} guest{b.guests === 1 ? "" : "s"}
            </p>
            <p className="text-sm text-ink/75">{peso(b.total)} · {b.paymentDetail} · {b.paymentStatus}</p>
            {b.requests && <p className="text-sm text-ink/60">Request: {b.requests}</p>}
            {b.status === "Pending" && (
              <div className="mt-3 flex gap-2">
                <button className="btn-primary" disabled={busy === b.id} onClick={() => decide(b, true)}>Accept</button>
                <button className="btn-danger" disabled={busy === b.id} onClick={() => decide(b, false)}>Decline</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
