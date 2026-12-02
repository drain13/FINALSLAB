export const peso = (n) => "₱" + Number(n || 0).toLocaleString("en-PH");

export const same = (a, b) => String(a) === String(b);

export function errMsg(e) {
  if (!e.response) return "Cannot reach the server. Check that the API is running (npm run api) and VITE_API_URL is correct.";
  const d = e.response.data;
  return (typeof d === "string" && d) || d?.message || e.message || "Something went wrong.";
}

// Highest active discount that applies to a room (room-specific or "all").
export function bestPromo(promos, roomId) {
  const found = promos.filter((p) => p.active && (p.roomId === "all" || same(p.roomId, roomId)));
  return found.reduce((best, p) => (!best || Number(p.discount) > Number(best.discount) ? p : best), null);
}

export function discountedPrice(price, promo) {
  return promo ? Math.round(Number(price) * (1 - Number(promo.discount) / 100)) : Number(price);
}
