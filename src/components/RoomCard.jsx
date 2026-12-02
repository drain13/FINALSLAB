import { Link } from "react-router-dom";
import { peso, bestPromo } from "../lib/helpers";
import { imagesFor } from "../lib/roomImages";
import SlideImage from "./SlideImage";

export default function RoomCard({ room, promos, onView }) {
  const promo = bestPromo(promos, room.id);
  const price = promo ? Math.round(room.price * (1 - promo.discount / 100)) : room.price;
  const pics = imagesFor(room);

  return (
    <article className="card flex flex-col overflow-hidden">
      <button onClick={onView} className="group relative h-44 w-full overflow-hidden text-left" aria-label={`View photos of ${room.name}`}>
        <SlideImage src={pics[0]} room={room} />
        {promo && <span className="absolute left-3 top-3 rounded bg-brass px-2 py-0.5 text-xs font-medium text-white">{promo.discount}% off</span>}
        <span className="absolute bottom-3 right-3 rounded bg-black/65 px-2.5 py-1 text-xs text-white group-hover:bg-black/80">
          View photos{pics.length > 1 ? ` (${pics.length})` : ""}
        </span>
      </button>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-xs text-ink/60">{room.type} · {room.size} m²</p>
          <h3 className="font-display text-xl font-bold leading-tight">{room.name}</h3>
        </div>
        <p className="text-sm text-ink/80">{room.description}</p>
        <p className="text-sm text-ink/70">{room.bed} · up to {room.capacity} guests</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            {promo && <p className="text-xs text-brass">{promo.title}</p>}
            <p className="font-display text-2xl font-bold">
              {peso(price)}<span className="font-sans text-xs font-normal text-ink/60"> / night</span>
            </p>
            {promo && <p className="text-xs text-ink/50 line-through">{peso(room.price)}</p>}
          </div>
          <div className="flex gap-2">
            <button onClick={onView} className="btn-outline">Details</button>
            <Link to={`/rooms/${room.id}/book`} className="btn-primary">Book</Link>
          </div>
        </div>
      </div>
    </article>
  );
}
