export const today = () => new Date().toISOString().slice(0, 10);

export const nightsBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

export const peso = (n) => "₱" + Number(n || 0).toLocaleString("en-PH");

export const fmtDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });

export const same = (a, b) => String(a) === String(b);

export function errMsg(e) {
  if (!e.response) return "Cannot reach the server. Check that the API is running and VITE_API_URL is correct.";
  const d = e.response.data;
  return (typeof d === "string" && d) || d?.message || e.message || "Something went wrong.";
}

const overlaps = (aIn, aOut, bIn, bOut) => aIn < bOut && aOut > bIn;


export function isAvailable(bookings, roomId, checkIn, checkOut, excludeId) {
  return !bookings.some(
    (b) =>
      same(b.roomId, roomId) &&
      b.status === "Approved" &&
      !(excludeId && same(b.id, excludeId)) &&
      overlaps(checkIn, checkOut, b.checkIn, b.checkOut)
  );
}

export function bestPromo(promos, roomId) {
  const found = promos.filter((p) => p.active && (p.roomId === "all" || same(p.roomId, roomId)));
  return found.reduce((best, p) => (!best || Number(p.discount) > Number(best.discount) ? p : best), null);
}

export function priceStay(room, promos, checkIn, checkOut) {
  const nights = checkIn && checkOut ? Math.max(nightsBetween(checkIn, checkOut), 0) : 0;
  const base = nights * Number(room.price);
  const promo = bestPromo(promos, room.id);
  const discount = promo ? Math.round((base * Number(promo.discount)) / 100) : 0;
  return { nights, base, promo, discount, total: base - discount };
}

export function validateStay({ room, guests, checkIn, checkOut }) {
  const e = {};
  const g = Number(guests);
  if (!Number.isInteger(g) || g < 1) e.guests = "Enter at least 1 guest.";
  else if (g > Number(room.capacity)) e.guests = `This room fits up to ${room.capacity} guests.`;
  if (!checkIn) e.checkIn = "Choose a check-in date.";
  else if (checkIn < today()) e.checkIn = "Check-in cannot be in the past.";
  if (!checkOut) e.checkOut = "Choose a check-out date.";
  else if (checkIn && checkOut <= checkIn) e.checkOut = "Check-out must be after check-in.";
  return e;
}

export function validatePayment({ method, card, wallet }) {
  const e = {};
  if (method === "card") {
    if (!/^\d{16}$/.test(card.number.replace(/\s/g, ""))) e.cardNumber = "Card number must be 16 digits.";
    if (!card.name.trim()) e.cardName = "Enter the name on the card.";
    const m = card.expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) e.cardExpiry = "Use MM/YY.";
    else {
      const exp = new Date(2000 + Number(m[2]), Number(m[1]), 0, 23, 59);
      if (exp < new Date()) e.cardExpiry = "This card has expired.";
    }
    if (!/^\d{3,4}$/.test(card.cvv)) e.cardCvv = "CVV is 3 or 4 digits.";
  } else {
    if (!/^09\d{9}$/.test(wallet.number)) e.walletNumber = "Enter an 11-digit number starting with 09.";
  }
  return e;
}

export const hasErrors = (e) => Object.keys(e).length > 0;
