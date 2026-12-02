import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { bestPromo, peso } from "../lib/helpers";
import { imagesFor } from "../lib/roomImages";
import SlideImage from "./SlideImage";

export default function RoomModal({ room, promos, onClose }) {
  const pics = imagesFor(room);
  const count = Math.max(pics.length, 1);
  const [i, setI] = useState(0);
  const promo = bestPromo(promos, room.id);
  const price = promo ? Math.round(room.price * (1 - promo.discount / 100)) : room.price;

  const go = (n) => setI((n + count) % count);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + count) % count);
      if (e.key === "ArrowRight") setI((x) => (x + 1) % count);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [count, onClose]);

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-ink/70 p-0 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={room.name}>
      <div className="max-h-full w-full max-w-4xl overflow-y-auto rounded-t-xl bg-white sm:rounded-xl" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-64 bg-ink sm:h-96">
          <SlideImage src={pics[i]} room={room} />
          <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-sm font-medium text-ink hover:bg-white">Close</button>
          {count > 1 && (
            <>
              <button onClick={() => go(i - 1)} aria-label="Previous photo" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-lg text-ink hover:bg-white">‹</button>
              <button onClick={() => go(i + 1)} aria-label="Next photo" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-lg text-ink hover:bg-white">›</button>
              <p className="absolute bottom-3 left-3 rounded bg-black/65 px-2 py-0.5 text-xs text-white">{i + 1} / {count}</p>
            </>
          )}
        </div>

        {count > 1 && (
          <div className="flex gap-2 overflow-x-auto p-3">
            {pics.map((p, n) => (
              <button key={p} onClick={() => setI(n)} aria-label={`Photo ${n + 1}`} aria-current={n === i}
                className={`h-14 w-20 shrink-0 overflow-hidden rounded border-2 ${n === i ? "border-sea" : "border-transparent opacity-70 hover:opacity-100"}`}>
                <SlideImage src={p} room={room} />
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-5 p-5 md:grid-cols-3">
          <div className="md:col-span-2">
            <p className="text-xs text-ink/60">{room.type} · {room.size} m² · {room.view}</p>
            <h2 className="font-display text-2xl font-bold">{room.name}</h2>
            <p className="mt-2 text-ink/80">{room.description}</p>
            <p className="mt-3 text-sm">{room.bed} · up to {room.capacity} guests</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {room.amenities.map((a) => <li key={a} className="rounded bg-mist px-2 py-0.5 text-xs">{a}</li>)}
            </ul>
          </div>
          <div className="flex flex-col gap-3 rounded-lg bg-mist p-4">
            {promo && <p className="text-sm text-brass">{promo.title}: {promo.discount}% off</p>}
            <p className="font-display text-3xl font-bold">{peso(price)}<span className="font-sans text-sm font-normal text-ink/60"> / night</span></p>
            {promo && <p className="-mt-2 text-xs text-ink/50 line-through">{peso(room.price)}</p>}
            <Link to={`/rooms/${room.id}/book`} className="btn-primary mt-auto">Book this room</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
