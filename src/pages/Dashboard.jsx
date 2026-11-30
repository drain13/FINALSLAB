import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDataStore } from "../store/dataStore";
import { useAuthStore } from "../store/authStore";
import { errMsg } from "../lib/helpers";
import Notice from "../components/Notice";

export default function Dashboard() {
  const { rooms, promos, fetchRooms, fetchPromos } = useDataStore();
  const user = useAuthStore((s) => s.user);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchRooms(), fetchPromos()])
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [fetchRooms, fetchPromos]);

  const active = promos.filter((p) => p.active);
  const roomName = (id) => (id === "all" ? "Every room" : rooms.find((r) => String(r.id) === String(id))?.name || "Room");

  return (
    <div>
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h1 className="font-display max-w-2xl text-4xl font-bold leading-tight md:text-5xl">Stay by the bay. Pay less for the best rooms.</h1>
          <p className="mt-4 max-w-xl text-white/75">
            Current deals are listed below for each room. {user ? "Pick a room and send your reservation request." : "Create a free member account to book."}
          </p>
          <div className="mt-6 flex gap-3">
            {user ? <Link to="/rooms" className="btn bg-brass text-white hover:bg-[#9a6f26]">Browse rooms</Link> : (
              <>
                <Link to="/signup" className="btn bg-brass text-white hover:bg-[#9a6f26]">Become a member</Link>
                <Link to="/login" className="btn border border-white/40 text-white hover:bg-white/10">Log in</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="font-display text-2xl font-bold">Promo deals</h2>
        <div className="mt-4 space-y-3">
          <Notice tone="error">{error}</Notice>
          {loading && <p className="text-sm text-ink/60">Loading deals…</p>}
          {!loading && !error && active.length === 0 && <p className="text-sm text-ink/60">No promos right now. Check back soon.</p>}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {active.map((p) => (
            <article key={p.id} className="card flex gap-4 p-4">
              <p className="font-display text-4xl font-bold text-brass">{p.discount}%</p>
              <div>
                <h3 className="font-medium">{p.title}</h3>
                <p className="text-xs text-sea">{roomName(p.roomId)}</p>
                <p className="mt-1 text-sm text-ink/75">{p.description}</p>
                {user ? (
                  p.roomId !== "all" && <Link to={`/rooms/${p.roomId}/book`} className="mt-2 inline-block text-sm font-medium text-sea underline">Book this room</Link>
                ) : (
                  <Link to="/login" className="mt-2 inline-block text-sm font-medium text-sea underline">Log in to book</Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

