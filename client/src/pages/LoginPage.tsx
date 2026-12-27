import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, type Variants } from "motion/react";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Check,
  X,
} from "lucide-react";
import { useAuthStore } from "../store/authStore";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorKey, setErrorKey] = useState(0);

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
      setErrorKey((k) => k + 1);
    } finally {
      setBusy(false);
    }
  }

  const passwordChecks = {
    length: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /\d/.test(password),
  };
  const strengthScore =
    Number(passwordChecks.length) +
    Number(passwordChecks.hasLetter) +
    Number(passwordChecks.hasNumber);
  const strengthLabel =
    strengthScore <= 1 ? "Weak" : strengthScore === 2 ? "Fair" : "Strong";
  const strengthColor =
    strengthScore <= 1
      ? "bg-red-500"
      : strengthScore === 2
      ? "bg-amber-400"
      : "bg-emerald-400";

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.07, delayChildren: 0.1 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
  };

  // Shared input classes (autofill-safe)
  const inputClass =
    "w-full h-11 rounded-lg bg-[#111111] border border-white/10 pl-10 pr-4 text-sm text-white caret-white placeholder:text-neutral-600 " +
    "focus:outline-none focus:border-white/40 focus:bg-[#161616] focus:ring-2 focus:ring-white/10 " +
    "transition-all duration-200 " +
    "[&:-webkit-autofill]:bg-[#111111] [&:-webkit-autofill]:text-white";

  return (
    <main className="relative min-h-screen bg-[#050505] text-white flex items-center justify-center p-4 overflow-hidden selection:bg-white selection:text-black [-webkit-tap-highlight-color:transparent] [color-scheme:dark]">
      {/* Ambient drifting orbs */}
      <motion.div
        animate={{ x: [0, 40, 0], y: [0, -30, 0], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-white/[0.025] blur-3xl"
      />
      <motion.div
        animate={{ x: [0, -30, 0], y: [0, 40, 0], opacity: [0.3, 0.6, 0.3] }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
        className="pointer-events-none absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-white/[0.025] blur-3xl"
      />

      {/* Top Spotlight Beam */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[380px] bg-gradient-to-b from-white/20 via-white/5 to-transparent blur-3xl opacity-80"
      />
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-[160px] bg-gradient-to-b from-white/80 via-white/20 to-transparent blur-[1px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#050505_85%)]" />

      {/* Brand Badge */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="absolute top-6 left-6 flex items-center gap-2 text-white/70"
      >
        <motion.div
          animate={{ boxShadow: ["0 0 0px rgba(255,255,255,0)", "0 0 12px rgba(255,255,255,0.15)", "0 0 0px rgba(255,255,255,0)"] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center backdrop-blur-md"
        >
          <span className="text-xs font-bold tracking-tighter">N</span>
        </motion.div>
        <span className="text-xs tracking-[0.3em] text-white/50 hidden sm:inline-block">
          NOVA
        </span>
      </motion.div>

      {/* Main Form Container */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 w-full max-w-[400px]"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <AnimatePresence mode="wait">
            <motion.h1
              key={register ? "signup-title" : "signin-title"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="text-[24px] sm:text-[26px] font-semibold tracking-tight leading-snug text-white"
            >
              {register ? "Create your account" : "Welcome back"}
            </motion.h1>
          </AnimatePresence>
          <AnimatePresence mode="wait">
            <motion.p
              key={register ? "signup-sub" : "signin-sub"}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="text-xs text-neutral-500 mt-2.5"
            >
              {register
                ? "Sign up to unlock the full potential of NOVA."
                : "Sign in to continue to your assistant."}
            </motion.p>
          </AnimatePresence>
        </motion.div>

        {/* Form */}
        <motion.form
          variants={containerVariants}
          onSubmit={submit}
          className="space-y-3"
          noValidate
        >
          {/* Name field */}
          <AnimatePresence mode="wait">
            {register && (
              <motion.div
                key="name-field"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: "easeInOut" }}
                className="overflow-hidden group"
              >
                <label className="block text-[11px] uppercase tracking-wider text-neutral-500 group-focus-within:text-white transition-colors mb-1.5">
                  Full name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-white transition-colors" />
                  <input
                    required
                    minLength={2}
                    autoComplete="name"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Email */}
          <motion.div variants={itemVariants} className="group">
            <label className="block text-[11px] uppercase tracking-wider text-neutral-500 group-focus-within:text-white transition-colors mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-white transition-colors" />
              <input
                required
                type="email"
                autoComplete="email"
                inputMode="email"
                spellCheck={false}
                autoCapitalize="none"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
          </motion.div>

          {/* Password */}
          <motion.div variants={itemVariants} className="group">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] uppercase tracking-wider text-neutral-500 group-focus-within:text-white transition-colors">
                Password
              </label>
              {register && (
                <span
                  className={`text-[10px] font-medium transition-colors ${
                    strengthScore <= 1
                      ? "text-red-400"
                      : strengthScore === 2
                      ? "text-amber-400"
                      : "text-emerald-400"
                  }`}
                >
                  {password ? strengthLabel : ""}
                </span>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-white transition-colors" />
              <input
                required
                minLength={8}
                type={showPassword ? "text" : "password"}
                autoComplete={register ? "new-password" : "current-password"}
                placeholder={
                  register ? "Minimum 8 characters" : "Enter your password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Strength meter */}
            <AnimatePresence>
              {register && password.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="flex gap-1 mt-2">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        style={{ transformOrigin: "left" }}
                        transition={{ duration: 0.2, delay: i * 0.04 }}
                        className={`h-0.5 flex-1 rounded-full transition-colors duration-300 ${
                          i < strengthScore ? strengthColor : "bg-white/10"
                        }`}
                      />
                    ))}
                  </div>

                  <ul className="mt-2.5 space-y-1">
                    {[
                      { ok: passwordChecks.length, label: "At least 8 characters" },
                      { ok: passwordChecks.hasLetter, label: "Contains a letter" },
                      { ok: passwordChecks.hasNumber, label: "Contains a number" },
                    ].map((req) => (
                      <motion.li
                        key={req.label}
                        layout
                        className={`flex items-center gap-1.5 text-[11px] transition-colors duration-200 ${
                          req.ok ? "text-emerald-400" : "text-neutral-500"
                        }`}
                      >
                        {req.ok ? (
                          <Check size={12} />
                        ) : (
                          <X size={12} className="opacity-40" />
                        )}
                        {req.label}
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Error with shake */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key={`error-${errorKey}`}
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  x: [0, -6, 6, -4, 4, 0],
                }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{
                  duration: 0.4,
                  x: { duration: 0.4, ease: "easeInOut" },
                }}
                className="flex items-start gap-2.5 rounded-lg bg-red-500/10 border border-red-500/30 px-3.5 py-2.5"
              >
                <AlertCircle
                  size={16}
                  className="text-red-400 flex-shrink-0 mt-0.5"
                />
                <p className="text-xs text-red-300 leading-relaxed">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit */}
          <motion.button
            variants={itemVariants}
            whileHover={{ scale: busy ? 1 : 1.01 }}
            whileTap={{ scale: busy ? 1 : 0.985 }}
            type="submit"
            disabled={busy}
            className="w-full h-11 rounded-lg bg-white text-black hover:bg-neutral-200 border border-white font-medium text-sm transition disabled:opacity-60 disabled:pointer-events-none mt-2 flex items-center justify-center gap-2"
          >
            {busy ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Please wait...
              </>
            ) : register ? (
              "Create account"
            ) : (
              "Sign in"
            )}
          </motion.button>
        </motion.form>

        {/* Footer Toggle */}
        <motion.div variants={itemVariants} className="mt-6 text-center">
          <p className="text-xs text-neutral-500">
            {register ? "Already have an account?" : "New to NOVA?"}{" "}
            <button
              type="button"
              onClick={() => {
                setRegister(!register);
                setError("");
              }}
              className="text-white hover:text-neutral-300 underline underline-offset-4 decoration-white/30 hover:decoration-white transition"
            >
              {register ? "Sign in" : "Create an account"}
            </button>
          </p>
        </motion.div>
      </motion.div>
    </main>
  );
}