import { useState } from "react";
import api from "../api/axios";
import { useAuthStore } from "../store/authStore";
import { errMsg, same } from "../lib/helpers";
import Field from "../components/Field";
import Notice from "../components/Notice";

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone || "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const change = (e) => { setSaved(false); setForm({ ...form, [e.target.name]: e.target.value }); };
  const cls = (k) => `input ${errors[k] ? "input-error" : ""}`;

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError(""); setSaved(false);
    const e = {};
    if (form.name.trim().length < 2) e.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address.";
    if (!/^09\d{9}$/.test(form.phone)) e.phone = "Enter an 11-digit mobile number starting with 09.";
    if (form.password && form.password.length < 8) e.password = "Use at least 8 characters.";
    if (form.password !== form.confirm) e.confirm = "Passwords do not match.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      const { data: users } = await api.get("/users");
      if (users.some((u) => !same(u.id, user.id) && u.email.toLowerCase() === form.email.trim().toLowerCase()))
        return setErrors({ email: "Another account already uses this email." });
      const { data } = await api.put(`/users/${user.id}`, {
        ...user, name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone,
        password: form.password || user.password,
      });
      updateUser(data);
      setForm({ ...form, password: "", confirm: "" });
      setSaved(true);
    } catch (err) {
      setServerError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Profile</h1>
      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        <Notice tone="error">{serverError}</Notice>
        {saved && <Notice tone="success">Profile saved.</Notice>}
        <Field label="Full name" error={errors.name}><input className={cls("name")} name="name" value={form.name} onChange={change} /></Field>
        <Field label="Email" error={errors.email}><input className={cls("email")} name="email" type="email" value={form.email} onChange={change} /></Field>
        <Field label="Mobile number" error={errors.phone}><input className={cls("phone")} name="phone" type="tel" value={form.phone} onChange={change} /></Field>
        <Field label="New password" error={errors.password} hint="Leave blank to keep your current password."><input className={cls("password")} name="password" type="password" value={form.password} onChange={change} autoComplete="new-password" /></Field>
        <Field label="Confirm new password" error={errors.confirm}><input className={cls("confirm")} name="confirm" type="password" value={form.confirm} onChange={change} autoComplete="new-password" /></Field>
        <button className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
      </form>
    </div>
  );
}
