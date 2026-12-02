import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const links = [["/", "Dashboard"], ["/contact", "Contact"]];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const cls = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${isActive ? "bg-white/15 text-white" : "text-white/75 hover:text-white"}`;

  return (
    <header className="bg-ink text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="font-display text-xl font-bold tracking-tight">PalKu Hotel</Link>

        <button className="rounded-md p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          <span className="block h-0.5 w-5 bg-white" />
          <span className="mt-1 block h-0.5 w-5 bg-white" />
          <span className="mt-1 block h-0.5 w-5 bg-white" />
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end className={cls}>{label}</NavLink>
          ))}
        </div>
      </nav>

      {open && (
        <div className="flex flex-col gap-1 border-t border-white/10 px-4 pb-3 md:hidden">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end className={cls} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
        </div>
      )}
    </header>
  );
}
