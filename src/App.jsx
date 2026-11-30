import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import { GuestRoute, ProtectedRoute, PublicRoute } from "./components/ProtectedRoute";
import Notice from "./components/Notice";
import { ensureSeed } from "./api/seed";
import { errMsg } from "./lib/helpers";
import Dashboard from "./pages/Dashboard";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Signup from "./pages/Signup";


export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    ensureSeed().catch((e) => setError(errMsg(e))).finally(() => setReady(true));
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {error && <div className="mx-auto max-w-6xl px-4 pt-4"><Notice tone="error">{error}</Notice></div>}
        {!ready ? (
          <p className="p-8 text-sm text-ink/60">Starting up…</p>
        ) : (
          <Routes>
            <Route path="/" element={<PublicRoute><Dashboard /></PublicRoute>} />
            <Route path="/contact" element={<PublicRoute><Contact /></PublicRoute>} />
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />

          
            <Route path="*" element={<div className="p-10 text-center"><h1 className="font-display text-3xl font-bold">Page not found</h1></div>} />
          </Routes>
        )}
      </main>
      <footer className="border-t border-line py-4 text-center text-xs text-ink/60">Alon Hotel · 12 Bayview Road, General Trias, Cavite</footer>
    </div>
  );
}
