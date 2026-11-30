import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuthStore } from "../store/authStore";
import { errMsg } from "../lib/helpers";
import Field from "../components/Field";
import Notice from "../components/Notice";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const location = useLocation();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email address.";
    if (!form.password) errs.password = "Enter your password.";
    setErrors(errs);
    setServerError("");
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const { data } = await api.get("/users");
      const user = data.find((u) => u.email.toLowerCase() === form.email.trim().toLowerCase() && u.password === form.password);
      if (!user) return setServerError("Email or password is incorrect.");
      login(user);
      // Role decides where the user lands.
      navigate(user.role === "admin" ? "/admin" : location.state?.from || "/", { replace: true });
    } catch (err) {
      setServerError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-3xl font-bold">Log in</h1>
      <p className="mt-1 text-sm text-ink/70">Members and hotel staff use the same page.</p>
      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        <Notice tone="error">{serverError}</Notice>
        <Field label="Email" error={errors.email}>
          <input className={`input ${errors.email ? "input-error" : ""}`} name="email" type="email" value={form.email} onChange={change} autoComplete="email" />
        </Field>
        <Field label="Password" error={errors.password}>
          <input className={`input ${errors.password ? "input-error" : ""}`} name="password" type="password" value={form.password} onChange={change} autoComplete="current-password" />
        </Field>
        <button className="btn-primary w-full" disabled={loading}>{loading ? "Logging in…" : "Log in"}</button>
      </form>
      <p className="mt-4 text-sm">No account yet? <Link to="/signup" className="font-medium text-sea underline">Sign up</Link></p>
    </div>
  );
}
