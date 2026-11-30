import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuthStore } from "../store/authStore";
import { errMsg } from "../lib/helpers";
import Field from "../components/Field";
import Notice from "../components/Notice";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address.";
    if (!/^09\d{9}$/.test(form.phone)) e.phone = "Enter an 11-digit mobile number starting with 09.";
    if (form.password.length < 8) e.password = "Use at least 8 characters.";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    setErrors(errs);
    setServerError("");
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const { data: users } = await api.get("/users");
      if (users.some((u) => u.email.toLowerCase() === form.email.trim().toLowerCase()))
        return setErrors({ email: "An account with this email already exists." });
      // Every sign-up is a member. Admin accounts are never created here.
      const { data } = await api.post("/users", {
        name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone, password: form.password, role: "member",
      });
      login(data);
      navigate("/rooms", { replace: true });
    } catch (err) {
      setServerError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  const input = (name, type = "text", auto) => (
    <input className={`input ${errors[name] ? "input-error" : ""}`} name={name} type={type} value={form[name]} onChange={change} autoComplete={auto} />
  );

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-3xl font-bold">Become a member</h1>
      <p className="mt-1 text-sm text-ink/70">Members can view rooms, book, and manage reservations.</p>
      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        <Notice tone="error">{serverError}</Notice>
        <Field label="Full name" error={errors.name}>{input("name", "text", "name")}</Field>
        <Field label="Email" error={errors.email}>{input("email", "email", "email")}</Field>
        <Field label="Mobile number" error={errors.phone} hint="Example: 09171234567">{input("phone", "tel", "tel")}</Field>
        <Field label="Password" error={errors.password}>{input("password", "password", "new-password")}</Field>
        <Field label="Confirm password" error={errors.confirm}>{input("confirm", "password", "new-password")}</Field>
        <button className="btn-primary w-full" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="mt-4 text-sm">Already a member? <Link to="/login" className="font-medium text-sea underline">Log in</Link></p>
    </div>
  );
}
