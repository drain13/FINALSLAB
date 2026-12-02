import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDataStore } from "../store/dataStore";
import { bestPromo, discountedPrice, errMsg, peso, same } from "../lib/helpers";
import Notice from "../components/Notice";

export default function Dashboard() {
  const { rooms, promos, fetchRooms, fetchPromos } = useDataStore();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchRooms(), fetchPromos()])
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [fetchRooms, fetchPromos]);

  const active = promos.filter((p) => p.active);
  const roomName = (id) => (id === "all" ? "Every room" : rooms.find((r) => same(r.id, id))?.name || "Room");

  return (
    <div>
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h1 className="font-display max-w-2xl text-4xl font-bold leading-tight md:text-5xl">Stay by the bay. Pay less for the best rooms.</h1>
          <p className="mt-4 max-w-xl text-white/75">
            Browse our rooms and current deals below. To reserve, contact the front desk.
          </p>
          <div className="mt-6 flex gap-3">
            <a href="#rooms" className="btn bg-brass text-white hover:bg-[#9a6f26]">Browse rooms</a>
            <Link to="/contact" className="btn border border-white/40 text-white hover:bg-white/10">Contact us</Link>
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
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="rooms" className="mx-auto max-w-6xl scroll-mt-4 px-4 pb-14">
        <h2 className="font-display text-2xl font-bold">Our rooms</h2>
        {!loading && !error && rooms.length === 0 && <p className="mt-4 text-sm text-ink/60">No rooms to show right now.</p>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((r) => {
            const promo = bestPromo(promos, r.id);
            return (
              <article key={r.id} className="card flex flex-col p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-sea">{r.type}</p>
                <h3 className="font-display text-xl font-bold">{r.name}</h3>
                <p className="mt-1 text-sm text-ink/75">{r.description}</p>
                <p className="mt-3 text-sm text-ink/75">
                  {r.bed} · {r.size} m² · up to {r.capacity} guests · {r.view}
                </p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {r.amenities.map((a) => (
                    <li key={a} className="rounded bg-mist px-2 py-0.5 text-xs">{a}</li>
                  ))}
                </ul>
                <div className="mt-auto pt-4">
                  {promo ? (
                    <p>
                      <span className="font-display text-2xl font-bold text-brass">{peso(discountedPrice(r.price, promo))}</span>
                      <span className="ml-2 text-sm text-ink/50 line-through">{peso(r.price)}</span>
                      <span className="text-sm text-ink/60"> / night</span>
                      <span className="mt-1 block text-xs text-sea">{promo.title} · {promo.discount}% off</span>
                    </p>
                  ) : (
                    <p>
                      <span className="font-display text-2xl font-bold">{peso(r.price)}</span>
                      <span className="text-sm text-ink/60"> / night</span>
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
