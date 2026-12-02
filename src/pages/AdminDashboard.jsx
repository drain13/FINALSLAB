import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
  timeout: 5000,
});

const NAVY = "#15263a";
const GOLD = "#b8862f";
const serif = { fontFamily: "'Fraunces', Georgia, serif" };

const peso = (n) => "₱" + Number(n || 0).toLocaleString("en-PH");
const nights = (a, b) =>
  Math.max(1, Math.round((new Date(b) - new Date(a)) / 86400000));

const badge = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

const btn = "rounded px-3 py-1.5 text-xs font-medium transition active:scale-95";
const goldBtn = `${btn} text-white hover:brightness-110`;
const lineBtn = `${btn} border border-slate-300 text-slate-700 hover:bg-slate-50`;

const seedRooms = [
  { id: 1, name: "Bayview Standard", type: "Standard", rate: 1800, available: true },
  { id: 2, name: "Garden Deluxe", type: "Deluxe", rate: 2800, available: true },
  { id: 3, name: "Sunset Suite", type: "Suite", rate: 4500, available: false },
];

const seedBookings = [
  { id: 101, guest: "Maria Santos", roomId: 2, checkIn: "2026-12-05", checkOut: "2026-12-07", status: "Pending" },
  { id: 102, guest: "John Reyes", roomId: 1, checkIn: "2026-12-03", checkOut: "2026-12-04", status: "Approved" },
  { id: 103, guest: "Ana Cruz", roomId: 3, checkIn: "2026-12-10", checkOut: "2026-12-13", status: "Pending" },
  { id: 104, guest: "Paolo Dela Cruz", roomId: 2, checkIn: "2026-11-28", checkOut: "2026-11-30", status: "Cancelled" },
];

const useAdminStore = create(
  persist(
    (set, get) => ({
  rooms: [],
  bookings: [],
  loading: true,
  offline: false,
  toast: null,
  seeded: false,

  notify: (msg, type = "ok") => {
    set({ toast: { msg, type } });
    setTimeout(() => set((s) => (s.toast?.msg === msg ? { toast: null } : s)), 2500);
  },

  fetchAll: async () => {
    set({ loading: true });
    try {
      const [r, b] = await Promise.all([api.get("/rooms"), api.get("/bookings")]);
      set({ rooms: r.data, bookings: b.data, offline: false });
    } catch {
      set((s) =>
        s.seeded
          ? { offline: true }
          : { rooms: seedRooms, bookings: seedBookings, seeded: true, offline: true }
      );
    } finally {
      set({ loading: false });
    }
  },

  setBookingStatus: async (id, status) => {
    const prev = get().bookings;
    set({ bookings: prev.map((b) => (b.id === id ? { ...b, status } : b)) });
    try {
      if (!get().offline) await api.patch(`/bookings/${id}`, { status });
      get().notify(`Booking ${status.toLowerCase()}`);
    } catch {
      set({ bookings: prev });
      get().notify("Couldn't update the booking. Try again.", "err");
    }
  },

  saveRoom: async (room) => {
    const prev = get().rooms;
    try {
      if (room.id) {
        set({ rooms: prev.map((r) => (r.id === room.id ? { ...r, ...room } : r)) });
        if (!get().offline) await api.put(`/rooms/${room.id}`, room);
        get().notify("Room updated");
      } else {
        let created = { ...room, id: Date.now(), available: true };
        if (!get().offline) created = (await api.post("/rooms", created)).data;
        set({ rooms: [...prev, created] });
        get().notify("Room added");
      }
    } catch {
      set({ rooms: prev });
      get().notify("Couldn't save the room. Try again.", "err");
    }
  },

  toggleRoom: async (id) => {
    const prev = get().rooms;
    const room = prev.find((r) => r.id === id);
    const next = { ...room, available: !room.available };
    set({ rooms: prev.map((r) => (r.id === id ? next : r)) });
    try {
      if (!get().offline) await api.put(`/rooms/${id}`, next);
      get().notify(next.available ? "Room is now available" : "Room marked unavailable");
    } catch {
      set({ rooms: prev });
      get().notify("Couldn't update the room. Try again.", "err");
    }
  },
    }),
    {
      name: "palku-admin",
      partialize: (s) => ({ rooms: s.rooms, bookings: s.bookings, seeded: s.seeded }),
    }
  )
);

const links = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/bookings", label: "Bookings" },
  { to: "/admin/rooms", label: "Rooms" },
];

function AdminLayout() {
  const { fetchAll, offline, loading, toast } = useAdminStore();
  const { pathname } = useLocation();

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <div className="min-h-screen bg-white text-slate-800" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`
        @keyframes pageIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 10px); } to { opacity: 1; transform: translate(-50%, 0); } }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
      `}</style>

      <header style={{ background: NAVY }} className="sticky top-0 z-10 flex items-center justify-between px-3 py-2.5 sm:px-6">
        <span className="text-sm font-bold text-white sm:text-base" style={serif}>
          PalKu Hotel <span className="font-normal text-slate-300">Admin</span>
        </span>
        <nav className="flex gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive ? "bg-slate-600/60 text-white" : "text-slate-300 hover:text-white"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </header>

      {offline && !loading && (
        <div className="mx-3 mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:mx-6">
          Cannot reach the server. Showing data saved in this browser, so changes stay on this device only.
        </div>
      )}

      <main key={pathname} className="mx-auto max-w-5xl px-3 py-6 sm:px-6" style={{ animation: "pageIn .25s ease-out" }}>
        <Outlet />
      </main>

      {toast && (
        <div
          key={toast.msg}
          className={`fixed bottom-6 left-1/2 rounded px-4 py-2 text-sm text-white shadow-lg ${
            toast.type === "err" ? "bg-red-600" : "bg-slate-800"
          }`}
          style={{ animation: "toastIn .2s ease-out forwards" }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}

function useCountUp(target, ms = 700) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf, start;
    const tick = (t) => {
      start ??= t;
      const p = Math.min(1, (t - start) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

function Stat({ label, value, money, suffix = "" }) {
  const n = useCountUp(value);
  return (
    <div className="rounded-lg border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:border-slate-300">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-bold" style={{ ...serif, color: NAVY }}>
        {money ? peso(n) : n}{suffix}
      </p>
    </div>
  );
}

function Overview() {
  const { rooms, bookings, loading } = useAdminStore();
  const roomOf = (id) => rooms.find((r) => r.id === id);

  const s = useMemo(() => {
    const revenue = bookings
      .filter((b) => b.status === "Approved")
      .reduce((sum, b) => sum + nights(b.checkIn, b.checkOut) * (roomOf(b.roomId)?.rate || 0), 0);
    return {
      total: bookings.length,
      pending: bookings.filter((b) => b.status === "Pending").length,
      free: rooms.filter((r) => r.available).length,
      revenue,
    };
  }, [bookings, rooms]);

  if (loading) {
    return (
      <div className="grid animate-pulse grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-20 rounded-lg bg-slate-100" />)}
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold" style={{ ...serif, color: NAVY }}>Dashboard</h1>
      <p className="mb-4 text-sm text-slate-500">A quick look at today's reservations.</p>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total bookings" value={s.total} />
        <Stat label="Pending approval" value={s.pending} />
        <Stat label="Available rooms" value={s.free} suffix={` / ${rooms.length}`} />
        <Stat label="Revenue (approved)" value={s.revenue} money />
      </div>

      <div className="mb-2 mt-8 flex items-end justify-between">
        <h2 className="text-lg font-bold" style={{ ...serif, color: NAVY }}>Recent bookings</h2>
        <Link to="/admin/bookings" className="text-xs text-slate-500 hover:text-slate-800">View all</Link>
      </div>
      <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
        {bookings.slice(0, 4).map((b) => (
          <div key={b.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <div>
              <p className="font-medium">{b.guest}</p>
              <p className="text-xs text-slate-500">{roomOf(b.roomId)?.name} · {b.checkIn} to {b.checkOut}</p>
            </div>
            <span className={`rounded border px-2 py-0.5 text-xs ${badge[b.status]}`}>{b.status}</span>
          </div>
        ))}
        {bookings.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-500">No bookings yet.</p>}
      </div>
    </>
  );
}

function Bookings() {
  const { rooms, bookings, loading, setBookingStatus } = useAdminStore();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const [confirmId, setConfirmId] = useState(null);
  const roomOf = (id) => rooms.find((r) => r.id === id);

  const shown = bookings.filter(
    (b) => (filter === "All" || b.status === filter) && b.guest.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <>
      <h1 className="text-2xl font-bold" style={{ ...serif, color: NAVY }}>Bookings</h1>
      <p className="mb-4 text-sm text-slate-500">Approve or cancel guest reservations.</p>

      <div className="mb-3 flex flex-col gap-2 sm:flex-row">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search guest name"
          className="flex-1 rounded border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500"
        />
        <div className="flex gap-1">
          {["All", "Pending", "Approved", "Cancelled"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded px-3 py-2 text-xs font-medium transition ${
                filter === s ? "text-white" : "border border-slate-300 text-slate-600 hover:bg-slate-50"
              }`}
              style={filter === s ? { background: NAVY } : undefined}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {["Guest", "Room", "Stay", "Total", "Status", ""].map((h) => (
                <th key={h} className="px-4 py-2.5 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading &&
              [0, 1, 2].map((i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={6} className="px-4 py-4"><div className="h-4 rounded bg-slate-100" /></td>
                </tr>
              ))}
            {!loading &&
              shown.map((b) => {
                const room = roomOf(b.roomId);
                const n = nights(b.checkIn, b.checkOut);
                return (
                  <tr key={b.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-medium">{b.guest}</td>
                    <td className="px-4 py-3">{room?.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{b.checkIn} to {b.checkOut} ({n}n)</td>
                    <td className="px-4 py-3">{peso(n * (room?.rate || 0))}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded border px-2 py-0.5 text-xs transition-colors ${badge[b.status]}`}>{b.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        {b.status === "Pending" && (
                          <button onClick={() => setBookingStatus(b.id, "Approved")} className={goldBtn} style={{ background: GOLD }}>
                            Approve
                          </button>
                        )}
                        {b.status !== "Cancelled" &&
                          (confirmId === b.id ? (
                            <button
                              onClick={() => { setBookingStatus(b.id, "Cancelled"); setConfirmId(null); }}
                              onBlur={() => setConfirmId(null)}
                              autoFocus
                              className="rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white active:scale-95"
                            >
                              Sure?
                            </button>
                          ) : (
                            <button onClick={() => setConfirmId(b.id)} className={lineBtn}>Cancel</button>
                          ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            {!loading && shown.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No bookings match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

const empty = { name: "", type: "Standard", rate: "" };
const field = "rounded border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500";

function Rooms() {
  const { rooms, loading, saveRoom, toggleRoom } = useAdminStore();
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.rate) return;
    await saveRoom({ ...form, id: editId, name: form.name.trim(), rate: Number(form.rate) });
    setForm(empty);
    setEditId(null);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setForm({ name: r.name, type: r.type, rate: r.rate });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <h1 className="text-2xl font-bold" style={{ ...serif, color: NAVY }}>Rooms</h1>
      <p className="mb-4 text-sm text-slate-500">Add rooms, update rates, and set availability.</p>

      <form
        onSubmit={submit}
        className={`mb-5 grid gap-2 rounded-lg border p-4 transition-colors sm:grid-cols-[2fr_1fr_1fr_auto] ${
          editId ? "border-amber-300 bg-amber-50/40" : "border-slate-200"
        }`}
      >
        <input className={field} placeholder="Room name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <select className={field} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          {["Standard", "Deluxe", "Suite"].map((t) => <option key={t}>{t}</option>)}
        </select>
        <input className={field} type="number" min="0" placeholder="Rate / night" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} />
        <div className="flex gap-2">
          <button type="submit" className={goldBtn} style={{ background: GOLD }}>{editId ? "Save changes" : "Add room"}</button>
          {editId && (
            <button type="button" className={lineBtn} onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>
          )}
        </div>
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        {loading && [0, 1].map((i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-slate-100" />)}
        {!loading &&
          rooms.map((r) => (
            <div key={r.id} className={`rounded-lg border border-slate-200 p-4 transition ${r.available ? "" : "bg-slate-50"}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold" style={{ ...serif, color: NAVY }}>{r.name}</p>
                  <p className="text-xs text-slate-500">{r.type} · {peso(r.rate)} / night</p>
                </div>
                <span className={`rounded border px-2 py-0.5 text-xs transition-colors ${r.available ? badge.Approved : badge.Cancelled}`}>
                  {r.available ? "Available" : "Unavailable"}
                </span>
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => startEdit(r)} className={lineBtn}>Edit</button>
                <button onClick={() => toggleRoom(r.id)} className={lineBtn}>
                  {r.available ? "Mark unavailable" : "Mark available"}
                </button>
              </div>
            </div>
          ))}
        {!loading && rooms.length === 0 && (
          <p className="col-span-full py-8 text-center text-sm text-slate-500">No rooms yet. Add your first room above.</p>
        )}
      </div>
    </>
  );
}

export default function AdminApp() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Overview />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="rooms" element={<Rooms />} />
      </Route>
    </Routes>
  );
}