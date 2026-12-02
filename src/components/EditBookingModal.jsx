import { useState } from "react";
import { useDataStore } from "../store/dataStore";
import { errMsg, hasErrors, isAvailable, priceStay, same, today, validateStay } from "../lib/helpers";
import Field from "./Field";
import Notice from "./Notice";

export default function EditBookingModal({ booking, room, onClose }) {
  const { promos, fetchBookings, updateBooking } = useDataStore();
  const [form, setForm] = useState({ guests: booking.guests, checkIn: booking.checkIn, checkOut: booking.checkOut, requests: booking.requests || "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const cls = (k) => `input ${errors[k] ? "input-error" : ""}`;

  const save = async (e) => {
    e.preventDefault();
    setServerError("");
    const errs = validateStay({ room, ...form });
    setErrors(errs);
    if (hasErrors(errs)) return;
    setSaving(true);
    try {
      const latest = await fetchBookings();
      if (!isAvailable(latest, room.id, form.checkIn, form.checkOut, booking.id)) {
        setErrors({ checkIn: "These dates are already booked for this room." });
        return;
      }
      const price = priceStay(room, promos, form.checkIn, form.checkOut);
      await updateBooking({
        ...booking, guests: Number(form.guests), checkIn: form.checkIn, checkOut: form.checkOut,
        requests: form.requests.trim(), nights: price.nights, discount: price.discount, total: price.total,
      });
      onClose();
    } catch (err) {
      setServerError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-ink/60 p-4" role="dialog" aria-modal="true" aria-label="Edit reservation">
      <form onSubmit={save} noValidate className="w-full max-w-md space-y-4 rounded-lg bg-white p-5">
        <h2 className="font-display text-xl font-bold">Edit reservation</h2>
        <p className="text-sm text-ink/70">{room.name}. Changes are re-checked for availability.</p>
        <Notice tone="error">{serverError}</Notice>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Guests" error={errors.guests}><input className={cls("guests")} type="number" min="1" name="guests" value={form.guests} onChange={change} /></Field>
          <Field label="Check-in" error={errors.checkIn}><input className={cls("checkIn")} type="date" min={today()} name="checkIn" value={form.checkIn} onChange={change} /></Field>
          <Field label="Check-out" error={errors.checkOut}><input className={cls("checkOut")} type="date" min={form.checkIn || today()} name="checkOut" value={form.checkOut} onChange={change} /></Field>
        </div>
        <Field label="Special requests"><textarea className="input" rows="2" name="requests" value={form.requests} onChange={change} /></Field>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>Close</button>
          <button className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </form>
    </div>
  );
}
