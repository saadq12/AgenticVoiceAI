import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const login = useAuthStore((s) => s.login);
  const signup = useAuthStore((s) => s.register);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (register) await signup({ name, email, password });
      else await login({ email, password });
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.message || "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080b14] text-white flex items-center justify-center p-5">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 space-y-5">
        <div className="text-center">
          <p className="text-cyan-400 tracking-[0.4em] text-sm">PERSONAL AI</p>
          <h1 className="text-4xl font-bold tracking-widest mt-3">NOVA</h1>
          <p className="text-gray-400 mt-2">{register ? "Create your account" : "Sign in to your assistant"}</p>
        </div>

        {register && (
          <input required minLength={2} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/10 p-4 outline-none focus:border-cyan-400" />
        )}

        <input required type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/10 p-4 outline-none focus:border-cyan-400" />
        <input required minLength={8} type="password" placeholder="Password (minimum 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/10 p-4 outline-none focus:border-cyan-400" />

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button disabled={busy} className="w-full rounded-xl bg-cyan-400 text-black font-semibold p-4 disabled:opacity-50">
          {busy ? "Please wait..." : register ? "Create account" : "Sign in"}
        </button>

        <button type="button" onClick={() => { setRegister(!register); setError(""); }} className="w-full text-sm text-gray-400 hover:text-cyan-400">
          {register ? "Already have an account? Sign in" : "New to NOVA? Create account"}
        </button>
      </form>
    </main>
  );
}
