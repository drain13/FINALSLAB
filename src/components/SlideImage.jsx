import { useEffect, useState } from "react";

const tint = {
  Standard: "from-sea to-sea-dark",
  Deluxe: "from-ink to-sea-dark",
  Suite: "from-[#8a6322] to-ink",
  Premium: "from-brass to-[#3b2a0d]",
};

export default function SlideImage({ src, room }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) {
    return (
      <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${tint[room.type] || tint.Standard}`}>
        <p className="font-display px-4 text-center text-2xl font-bold text-white/90">{room.name}</p>
      </div>
    );
  }
  return <img src={src} alt={`${room.name} room`} onError={() => setFailed(true)} className="h-full w-full object-cover" />;
}
