import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDataStore } from "../store/dataStore";
import { useAuthStore } from "../store/authStore";
import { errMsg, fmtDate, peso, same } from "../lib/helpers";
import StatusBadge from "../components/StatusBadge";
import Notice from "../components/Notice";
import EditBookingModal from "../components/EditBookingModal";

const tabs = ["All", "Pending", "Approved", "Declined", "Cancelled"];

export default function MyBookings() {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  const { rooms, bookings, fetchRooms, fetchBookings, updateBooking } = useDataStore();
  const [tab, setTab] = useState("All");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchRooms(), fetchBookings()]).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [fetchRooms, fetchBookings]);

  const mine = bookings.filter((b) => same(b.userId, user.id)).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  const shown = tab === "All" ? mine : mine.filter((b) => b.status === tab);

  const cancel = async (b) => {
    const refundNote = `You will be refunded ${peso(b.total)} to your ${b.paymentMethod}.`;
    if (!window.confirm(`Cancel this reservation? ${refundNote}`)) return;
    setError("");
    try {
      await updateBooking({ ...b, status: "Cancelled", paymentStatus: "Refunded" });
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">My bookings</h1>
      <div className="mt-4 space-y-3">
        {location.state?.created && <Notice tone="success">Payment received. Your request is Pending until the hotel approves it.</Notice>}
        <Notice tone="error">{error}</Notice>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}
            className={`rounded-full border px-3 py-1 text-sm ${tab === t ? "border-sea bg-sea text-white" : "border-line hover:bg-mist"}`}>{t}</button>
        ))}
      </div>

      {loading && <p className="mt-6 text-sm text-ink/60">Loading bookings…</p>}
      {!loading && shown.length === 0 && (
        <div className="card mt-6 p-6 text-center">
          <p>No {tab === "All" ? "" : tab.toLowerCase() + " "}bookings yet.</p>
          <Link to="/rooms" className="btn-primary mt-3">Browse rooms</Link>
        </div>
      )}

      <ul className="mt-6 space-y-4">
        {shown.map((b) => {
          const room = rooms.find((r) => same(r.id, b.roomId));
          const canEdit = b.status === "Pending";
          const canCancel = b.status === "Pending" || b.status === "Approved";
          return (
            <li key={b.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold">{b.roomName}</h2>
                  <p className="text-sm text-ink/70">{fmtDate(b.checkIn)} to {fmtDate(b.checkOut)} · {b.nights} night{b.nights === 1 ? "" : "s"} · {b.guests} guest{b.guests === 1 ? "" : "s"}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
              <div className="mt-3 flex flex-wrap items-end justify-between gap-3 text-sm">
                <div>
                  <p>Total {peso(b.total)} · {b.paymentDetail}</p>
                  <p className={b.paymentStatus === "Refunded" ? "text-brass" : "text-ink/60"}>Payment: {b.paymentStatus}</p>
                  {b.requests && <p className="text-ink/60">Request: {b.requests}</p>}
                </div>
                <div className="flex gap-2">
                  {canEdit && room && <button className="btn-outline" onClick={() => setEditing({ booking: b, room })}>Edit</button>}
                  {canCancel && <button className="btn-danger" onClick={() => cancel(b)}>Cancel and refund</button>}
                </div>
              </div>
              {b.status === "Pending" && <p className="mt-2 text-xs text-ink/60">Waiting for admin approval. You can edit until it is approved.</p>}
            </li>
          );
        })}
      </ul>

      {editing && <EditBookingModal booking={editing.booking} room={editing.room} onClose={() => setEditing(null)} />}
    </div>
  );
}
