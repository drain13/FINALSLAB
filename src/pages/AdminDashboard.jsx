import { useEffect, useState } from "react";
import { useDataStore } from "../store/dataStore";
import { errMsg, same } from "../lib/helpers";
import Field from "../components/Field";
import Notice from "../components/Notice";

const blank = { title: "", roomId: "all", discount: 10, description: "", active: true };

export default function AdminDashboard() {
  const { rooms, promos, fetchRooms, fetchPromos, savePromo, deletePromo } = useDataStore();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([fetchRooms(), fetchPromos()]).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [fetchRooms, fetchPromos]);

  const roomName = (id) => (id === "all" ? "Every room" : rooms.find((r) => same(r.id, id))?.name || "Unknown room");
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const cls = (k) => `input ${errors[k] ? "input-error" : ""}`;

  const submit = async (ev) => {
    ev.preventDefault();
    setError("");
    const e = {};
    if (form.title.trim().length < 3) e.title = "Enter a title of at least 3 characters.";
    const d = Number(form.discount);
    if (!Number.isFinite(d) || d < 1 || d > 90) e.discount = "Discount must be between 1 and 90.";
    if (!form.description.trim()) e.description = "Add a short description.";
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      await savePromo({ ...form, title: form.title.trim(), description: form.description.trim(), discount: d });
      setForm(blank);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const run = async (fn) => {
    setError("");
    try { await fn(); } catch (err) { setError(errMsg(err)); }
  };

  const remove = (p) => window.confirm(`Delete "${p.title}"?`) && run(() => deletePromo(p.id));

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-3">
      <section className="lg:col-span-2">
        <h1 className="font-display text-3xl font-bold">Promo deals</h1>
        <p className="mt-1 text-sm text-ink/70">Active promos appear on the public dashboard and lower the room price at checkout.</p>
        <div className="mt-4 space-y-3">
          <Notice tone="error">{error}</Notice>
          {loading && <p className="text-sm text-ink/60">Loading promos…</p>}
          {!loading && promos.length === 0 && <p className="text-sm text-ink/60">No promos yet. Add one using the form.</p>}
        </div>
        <ul className="mt-4 space-y-3">
          {promos.map((p) => (
            <li key={p.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium">{p.title} <span className="font-display text-brass">{p.discount}%</span></p>
                <p className="text-xs text-sea">{roomName(p.roomId)}</p>
                <p className="text-sm text-ink/75">{p.description}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-outline" onClick={() => run(() => savePromo({ ...p, active: !p.active }))}>{p.active ? "Hide" : "Show"}</button>
                <button className="btn-outline" onClick={() => { setForm(p); setErrors({}); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                <button className="btn-danger" onClick={() => remove(p)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <form onSubmit={submit} noValidate className="card h-fit space-y-4 p-4">
        <h2 className="font-display text-xl font-bold">{form.id ? "Edit promo" : "New promo"}</h2>
        <Field label="Title" error={errors.title}><input className={cls("title")} name="title" value={form.title} onChange={change} /></Field>
        <Field label="Applies to">
          <select className="input" name="roomId" value={form.roomId} onChange={change}>
            <option value="all">Every room</option>
            {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </Field>
        <Field label="Discount (%)" error={errors.discount}><input className={cls("discount")} type="number" name="discount" value={form.discount} onChange={change} /></Field>
        <Field label="Description" error={errors.description}><textarea className={cls("description")} rows="3" name="description" value={form.description} onChange={change} /></Field>
        <div className="flex gap-2">
          <button className="btn-primary" disabled={saving}>{saving ? "Saving…" : form.id ? "Save promo" : "Add promo"}</button>
          {form.id && <button type="button" className="btn-outline" onClick={() => { setForm(blank); setErrors({}); }}>Cancel edit</button>}
        </div>
      </form>
    </div>
  );
}
