import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const links = {
  guest: [["/", "Dashboard"], ["/contact", "Contact"], ["/login", "Log in"], ["/signup", "Sign up"]],
  member: [["/", "Dashboard"], ["/contact", "Contact"], ["/rooms", "Rooms"], ["/my-bookings", "My bookings"], ["/profile", "Profile"]],
  admin: [["/admin", "Promos"], ["/admin/bookings", "Bookings"]],
};

export default function Navbar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const items = links[user?.role || "guest"];

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/login");
  };

  const cls = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${isActive ? "bg-white/15 text-white" : "text-white/75 hover:text-white"}`;

  return (
    <header className="bg-ink text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to={user?.role === "admin" ? "/admin" : "/"} className="font-display text-xl font-bold tracking-tight">
          PalKu Hotel
          {user?.role === "admin" && <span className="ml-2 rounded bg-brass px-1.5 py-0.5 font-sans text-xs font-medium">Admin</span>}
        </Link>

        <button className="rounded-md p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          <span className="block h-0.5 w-5 bg-white" />
          <span className="mt-1 block h-0.5 w-5 bg-white" />
          <span className="mt-1 block h-0.5 w-5 bg-white" />
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {items.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/" || to === "/admin"} className={cls}>{label}</NavLink>
          ))}
          {user && (
            <button onClick={handleLogout} className="ml-2 rounded-md border border-white/30 px-3 py-1.5 text-sm hover:bg-white/10">
              Log out
            </button>
          )}
        </div>
      </nav>

      {open && (
        <div className="flex flex-col gap-1 border-t border-white/10 px-4 pb-3 md:hidden">
          {items.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/" || to === "/admin"} className={cls} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
          {user && <button onClick={handleLogout} className="rounded-md px-3 py-2 text-left text-sm text-white/75">Log out</button>}
        </div>
      )}
    </header>
  );
}
