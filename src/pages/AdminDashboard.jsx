import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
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

const hash = async (text) => {
  if (!window.crypto?.subtle) {
    let n = 5381;
    for (const c of text) n = (n * 33) ^ c.charCodeAt(0);
    return "x" + (n >>> 0).toString(16);
  }
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
};

const useAuth = create(
  persist(
    (set, get) => ({
      accounts: [],
      admin: null,
      register: async (name, gender, username, password) => {
        const taken = get().accounts.some((a) => a.username.toLowerCase() === username.toLowerCase());
        if (taken) return "That username is already taken.";
        const account = { name, gender, username, password: await hash(password), createdAt: new Date().toISOString() };
        set({ accounts: [...get().accounts, account] });
        return null;
      },
      login: async (username, password) => {
        const h = await hash(password);
        const found = get().accounts.find(
          (a) => a.username.toLowerCase() === username.toLowerCase() && a.password === h
        );
        if (!found) return false;
        set({ admin: { name: found.name, gender: found.gender, username: found.username, createdAt: found.createdAt } });
        return true;
      },
      logout: () => set({ admin: null }),
    }),
    { name: "palku-auth" }
  )
);

function RequireAdmin({ children }) {
  const { admin } = useAuth();
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}

function Avatar({ gender, size = 36 }) {
  const female = gender === "female";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 rounded-full" aria-hidden="true">
      <rect width="64" height="64" fill={female ? "#f3d9dc" : "#d6e2f0"} />
      {female && <path d="M13 60V30c0-13 8-20 19-20s19 7 19 20v30z" fill="#3b2a24" />}
      <path d="M8 64c2-12 12-18 24-18s22 6 24 18z" fill={female ? GOLD : NAVY} />
      <rect x="28" y="38" width="8" height="10" fill="#e8b996" />
      <ellipse cx="32" cy="29" rx="10" ry="12" fill="#f1c9a5" />
      {female ? (
        <path d="M21 28c0-10 5-14 11-14s11 4 11 14c-4-3-8-7-11-7s-7 4-11 7z" fill="#3b2a24" />
      ) : (
        <path d="M21.5 27c-1-10 4-15 10.5-15s11.5 5 10.5 15c-2-5-6-7-10.5-7s-8.5 2-10.5 7z" fill="#2b2220" />
      )}
      <circle cx="28" cy="31" r="1.2" fill="#3b2a24" />
      <circle cx="36" cy="31" r="1.2" fill="#3b2a24" />
      <path d="M28.5 36c2 1.8 5 1.8 7 0" stroke="#a0603f" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Login() {
  const { admin, accounts, login, register } = useAuth();
  const [mode, setMode] = useState(accounts.length ? "signin" : "signup");
  const [form, setForm] = useState({ name: "", gender: "", username: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);

  if (admin) return <Navigate to="/admin" replace />;

  const signup = mode === "signup";
  const change = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    setError("");
  };
  const fail = (msg) => {
    setError(msg);
    setNotice("");
    setShake((n) => n + 1);
  };

  const submit = async (e) => {
    e.preventDefault();
    const username = form.username.trim();
    if (signup) {
      if (!form.gender) return fail("Please choose Male or Female.");
      if (username.length < 3) return fail("Username must be at least 3 characters.");
      if (form.password.length < 6) return fail("Password must be at least 6 characters.");
      if (form.password !== form.confirm) return fail("Passwords don't match.");
    }
    setBusy(true);
    try {
      if (signup) {
        const err = await register(form.name.trim(), form.gender, username, form.password);
        if (err) {
          fail(err);
        } else {
          setMode("signin");
          setForm({ name: "", gender: "", username, password: "", confirm: "" });
          setNotice("Account created. Sign in to continue.");
        }
      } else if (!(await login(username, form.password))) {
        fail("Wrong username or password.");
      }
    } catch {
      fail("Something went wrong. Please try again.");
    }
    setBusy(false);
  };

  const switchMode = () => {
    setMode(signup ? "signin" : "signup");
    setForm({ name: "", gender: "", username: "", password: "", confirm: "" });
    setError("");
    setNotice("");
  };

  const input = "w-full rounded border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500";
  const label = "mb-1 mt-3 block text-xs text-slate-500";
  const ready = form.username && form.password && (!signup || (form.name && form.gender && form.confirm));

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-8"
      style={{ background: NAVY, fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      <style>{`
        @keyframes shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
      `}</style>
      <form
        key={shake}
        onSubmit={submit}
        className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl sm:p-6"
        style={shake ? { animation: "shake .3s" } : undefined}
      >
        <h1 className="text-2xl font-bold" style={{ ...serif, color: NAVY }}>PalKu Hotel</h1>
        <p className="mb-2 text-sm text-slate-500">
          {signup ? "Create an admin account." : "Sign in to the admin dashboard."}
        </p>

        {notice && (
          <p className="mt-3 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{notice}</p>
        )}

        {signup && (
          <>
            <label className={label}>Full name</label>
            <input className={input} value={form.name} autoComplete="name" onChange={change("name")} />

            <label className={label}>Gender</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                ["male", "Male"],
                ["female", "Female"],
              ].map(([value, text]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => { setForm({ ...form, gender: value }); setError(""); }}
                  className={`flex items-center gap-2 rounded border px-2 py-1.5 text-sm transition active:scale-[.98] ${
                    form.gender === value ? "border-transparent text-white" : "border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                  style={form.gender === value ? { background: NAVY } : undefined}
                >
                  <Avatar gender={value} size={28} />
                  {text}
                </button>
              ))}
            </div>
          </>
        )}

        <label className={label}>Username</label>
        <input className={input} value={form.username} autoComplete="username" onChange={change("username")} />

        <label className={label}>Password</label>
        <div className="relative">
          <input
            className={`${input} pr-14`}
            type={show ? "text" : "password"}
            value={form.password}
            autoComplete={signup ? "new-password" : "current-password"}
            onChange={change("password")}
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs text-slate-500 hover:text-slate-800"
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>

        {signup && (
          <>
            <label className={label}>Confirm password</label>
            <input
              className={input}
              type={show ? "text" : "password"}
              value={form.confirm}
              autoComplete="new-password"
              onChange={change("confirm")}
            />
          </>
        )}

        {error && <p className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={!ready || busy}
          className="mt-5 w-full rounded py-2.5 text-sm font-medium text-white transition hover:brightness-110 active:scale-[.98] disabled:opacity-50"
          style={{ background: GOLD }}
        >
          {busy ? "Please wait..." : signup ? "Create account" : "Sign in"}
        </button>

        <p className="mt-4 text-center text-xs text-slate-500">
          {signup ? "Already have an account?" : "No account yet?"}{" "}
          <button type="button" onClick={switchMode} className="font-medium underline hover:text-slate-800">
            {signup ? "Sign in" : "Create one"}
          </button>
        </p>
        <Link to="/" className="mt-2 block text-center text-xs text-slate-500 hover:text-slate-800">Back to guest site</Link>
      </form>
    </div>
  );
}

const links = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/bookings", label: "Bookings" },
  { to: "/admin/rooms", label: "Rooms" },
];

function AdminLayout() {
  const { fetchAll, offline, loading, toast } = useAdminStore();
  const { pathname } = useLocation();
  const { admin, logout } = useAuth();
  const first = admin.name.split(" ")[0];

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

      <header style={{ background: NAVY }} className="sticky top-0 z-10 px-3 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-y-2">
          <span className="text-sm font-bold text-white sm:text-base" style={serif}>
            PalKu Hotel <span className="font-normal text-slate-300">Admin</span>
          </span>
          <nav className="order-3 flex w-full gap-1 sm:order-2 sm:w-auto">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `flex-1 rounded px-3 py-1.5 text-center text-xs font-medium transition-colors sm:flex-none ${
                    isActive ? "bg-slate-600/60 text-white" : "text-slate-300 hover:text-white"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="order-2 flex items-center gap-2 sm:order-3">
            <NavLink
              to="/admin/profile"
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full p-0.5 text-xs text-slate-200 transition-colors hover:bg-slate-700 sm:pr-3 ${
                  isActive ? "bg-slate-600/60" : ""
                }`
              }
            >
              <Avatar gender={admin.gender} size={28} />
              <span className="hidden max-w-[110px] truncate sm:inline">{first}</span>
            </NavLink>
            <button
              onClick={logout}
              className="rounded border border-slate-500 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 active:scale-95"
            >
              Log out
            </button>
          </div>
        </div>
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
  const { admin } = useAuth();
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
      <div className="mb-4 flex items-center gap-3">
        <Avatar gender={admin.gender} size={48} />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold" style={{ ...serif, color: NAVY }}>Welcome, {admin.name.split(" ")[0]}</h1>
          <p className="text-sm text-slate-500">A quick look at today's reservations.</p>
        </div>
      </div>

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
        <div className="flex gap-1 overflow-x-auto">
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

      <div className="hidden overflow-x-auto rounded-lg border border-slate-200 md:block">
        <table className="w-full text-left text-sm">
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

      <div className="space-y-3 md:hidden">
        {loading && [0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-slate-100" />)}
        {!loading &&
          shown.map((b) => {
            const room = roomOf(b.roomId);
            const n = nights(b.checkIn, b.checkOut);
            return (
              <div key={b.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{b.guest}</p>
                    <p className="text-xs text-slate-500">{room?.name}</p>
                  </div>
                  <span className={`rounded border px-2 py-0.5 text-xs ${badge[b.status]}`}>{b.status}</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">{b.checkIn} to {b.checkOut} ({n}n)</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm font-medium">{peso(n * (room?.rate || 0))}</span>
                  <div className="flex gap-1.5">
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
                </div>
              </div>
            );
          })}
        {!loading && shown.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No bookings match your search.</p>
        )}
      </div>
    </>
  );
}

function Profile() {
  const { admin, logout } = useAuth();
  const joined = admin.createdAt
    ? new Date(admin.createdAt).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })
    : "-";
  const rows = [
    ["Full name", admin.name],
    ["Username", admin.username],
    ["Gender", { male: "Male", female: "Female" }[admin.gender] || "-"],
    ["Member since", joined],
  ];
  return (
    <>
      <h1 className="text-2xl font-bold" style={{ ...serif, color: NAVY }}>Profile</h1>
      <p className="mb-4 text-sm text-slate-500">Your admin account details.</p>
      <div className="max-w-xl rounded-lg border border-slate-200">
        <div className="flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
          <Avatar gender={admin.gender} size={88} />
          <div className="min-w-0">
            <p className="break-words text-xl font-bold" style={{ ...serif, color: NAVY }}>{admin.name}</p>
            <p className="text-sm text-slate-500">@{admin.username} · Administrator</p>
          </div>
        </div>
        <dl className="divide-y divide-slate-200 border-t border-slate-200 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 px-4 py-3 sm:grid sm:grid-cols-[10rem_1fr] sm:justify-start">
              <dt className="text-slate-500">{k}</dt>
              <dd className="break-words text-right font-medium sm:text-left">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="border-t border-slate-200 p-4">
          <button
            onClick={logout}
            className="w-full rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:scale-[.98] sm:w-auto"
          >
            Log out
          </button>
        </div>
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
      <Route path="login" element={<Login />} />
      <Route element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
        <Route index element={<Overview />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}