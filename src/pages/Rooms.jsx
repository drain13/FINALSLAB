import { useEffect, useState } from "react";
import { useDataStore } from "../store/dataStore";
import { errMsg } from "../lib/helpers";
import RoomCard from "../components/RoomCard";
import RoomModal from "../components/RoomModal";
import Notice from "../components/Notice";

export default function Rooms() {
  const { rooms, promos, fetchRooms, fetchPromos } = useDataStore();
  const [type, setType] = useState("All");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchRooms(), fetchPromos()]).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [fetchRooms, fetchPromos]);

  const types = ["All", ...new Set(rooms.map((r) => r.type))];
  const shown = type === "All" ? rooms : rooms.filter((r) => r.type === type);
  const room = rooms.find((r) => r.id === selected);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Rooms</h1>
      <p className="mt-1 text-ink/75">Check the price and deal on each card. Tap a room to see its photos.</p>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by room type">
        {types.map((t) => (
          <button key={t} onClick={() => setType(t)} aria-pressed={type === t}
            className={`rounded-full border px-3 py-1 text-sm ${type === t ? "border-sea bg-sea text-white" : "border-line hover:bg-mist"}`}>{t}</button>
        ))}
      </div>
      <div className="mt-5 space-y-3"><Notice tone="error">{error}</Notice>{loading && <p className="text-sm text-ink/60">Loading rooms…</p>}</div>
      <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((r) => <RoomCard key={r.id} room={r} promos={promos} onView={() => setSelected(r.id)} />)}
      </div>
      {room && <RoomModal room={room} promos={promos} onClose={() => setSelected(null)} />}
    </div>
  );
}
