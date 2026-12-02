import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDataStore } from "../store/dataStore";
import { useAuthStore } from "../store/authStore";
import { errMsg, hasErrors, isAvailable, peso, priceStay, same, today, validatePayment, validateStay } from "../lib/helpers";
import Field from "../components/Field";
import Notice from "../components/Notice";
import PaymentForm from "../components/PaymentForm";

export default function BookRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { rooms, promos, fetchRooms, fetchPromos, fetchBookings, createBooking } = useDataStore();

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ guests: 1, checkIn: "", checkOut: "", requests: "" });
  const [method, setMethod] = useState("card");
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [wallet, setWallet] = useState({ provider: "GCash", number: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([fetchRooms(), fetchPromos()]).catch((e) => setServerError(errMsg(e))).finally(() => setLoading(false));
  }, [fetchRooms, fetchPromos]);

  const room = rooms.find((r) => same(r.id, id));
  if (loading) return <p className="p-8 text-sm text-ink/60">Loading room…</p>;
  if (!room) return (
    <div className="mx-auto max-w-xl space-y-3 px-4 py-10">
      <Notice tone="error">{serverError || "This room does not exist."}</Notice>
      <Link to="/rooms" className="btn-outline">Back to rooms</Link>
    </div>
  );

  const price = priceStay(room, promos, form.checkIn, form.checkOut);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const cls = (k) => `input ${errors[k] ? "input-error" : ""}`;

  const submit = async (e) => {
    e.preventDefault();
    setServerError("");
    const errs = { ...validateStay({ room, ...form }), ...validatePayment({ method, card, wallet }) };
    setErrors(errs);
    if (hasErrors(errs)) return;

    setSubmitting(true);
    try {
      const latest = await fetchBookings();
      if (!isAvailable(latest, room.id, form.checkIn, form.checkOut)) {
        setErrors({ checkIn: "These dates are already booked for this room. Try other dates." });
        return;
      }
      const digits = card.number.replace(/\s/g, "");
      await createBooking({
        userId: user.id, guestName: user.name, guestEmail: user.email,
        roomId: room.id, roomName: room.name,
        guests: Number(form.guests), checkIn: form.checkIn, checkOut: form.checkOut, requests: form.requests.trim(),
        nights: price.nights, discount: price.discount, total: price.total,
        paymentMethod: method === "card" ? "Card" : wallet.provider,
        paymentDetail: method === "card" ? `Card ending ${digits.slice(-4)}` : `${wallet.provider} ${wallet.number.slice(0, 2)}•••••${wallet.number.slice(-4)}`,
        paymentStatus: "Paid", status: "Pending", createdAt: new Date().toISOString(),
      });
      navigate("/my-bookings", { state: { created: true } });
    } catch (err) {
      setServerError(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link to="/rooms" className="text-sm text-sea underline">All rooms</Link>
      <h1 className="font-display mt-2 text-3xl font-bold">Book {room.name}</h1>
      <p className="text-sm text-ink/70">{room.bed} · up to {room.capacity} guests · {peso(room.price)} per night</p>

      <form onSubmit={submit} noValidate className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Notice tone="error">{serverError}</Notice>
          <fieldset className="grid gap-4 sm:grid-cols-3">
            <legend className="font-display mb-3 text-lg font-bold">Stay details</legend>
            <Field label="Guests" error={errors.guests} hint={`Max ${room.capacity}`}>
              <input className={cls("guests")} type="number" min="1" name="guests" value={form.guests} onChange={change} />
            </Field>
            <Field label="Check-in" error={errors.checkIn}>
              <input className={cls("checkIn")} type="date" min={today()} name="checkIn" value={form.checkIn} onChange={change} />
            </Field>
            <Field label="Check-out" error={errors.checkOut}>
              <input className={cls("checkOut")} type="date" min={form.checkIn || today()} name="checkOut" value={form.checkOut} onChange={change} />
            </Field>
            <div className="sm:col-span-3">
              <Field label="Special requests (optional)">
                <textarea className="input" rows="2" name="requests" value={form.requests} onChange={change} />
              </Field>
            </div>
          </fieldset>
          <PaymentForm {...{ method, setMethod, card, setCard, wallet, setWallet, errors }} />
        </div>

        <aside className="card h-fit space-y-2 p-4 text-sm">
          <h2 className="font-display text-lg font-bold">Summary</h2>
          <div className="flex justify-between"><span>{peso(room.price)} × {price.nights} night{price.nights === 1 ? "" : "s"}</span><span>{peso(price.base)}</span></div>
          {price.promo && <div className="flex justify-between text-emerald-800"><span>{price.promo.title} (−{price.promo.discount}%)</span><span>−{peso(price.discount)}</span></div>}
          <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><span>Total</span><span>{peso(price.total)}</span></div>
          <p className="text-xs text-ink/60">Your request stays Pending until the hotel approves it. You can edit or cancel it in My bookings.</p>
          <button className="btn-primary w-full" disabled={submitting}>{submitting ? "Sending…" : `Pay ${peso(price.total)} and request`}</button>
        </aside>
      </form>
    </div>
  );
}
