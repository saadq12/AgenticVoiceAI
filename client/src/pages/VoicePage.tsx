import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Mic,
  MicOff,
  Power,
  Volume2,
  Sparkles,
  Loader2,
  LogOut,
} from "lucide-react";
import api from "../services/api";
import { startVoiceSession } from "../services/voice";
import { createMicrophone, playAudio } from "../services/audio";
import { useAuthStore } from "../store/authStore";

export default function VoicePage() {
  const [status, setStatus] = useState("disconnected");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const sessionRef = useRef<any>(null);
  const micRef = useRef<{ stop: () => void } | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  async function connect() {
    try {
      setError("");
      setStatus("connecting");

      const { data } = await api.post("/voice/session");

      const session = await startVoiceSession(
        data.token,
        setStatus,
        playAudio,
        (text) => setMessages((prev) => [...prev, text])
      );

      sessionRef.current = session;

      const mic = await createMicrophone((audio) => {
        session.sendRealtimeInput({
          audio: {
            data: audio,
            mimeType: "audio/pcm;rate=16000",
          },
        });
      });

      micRef.current = mic;
      setStatus("listening");
    } catch (err: any) {
      setStatus("error");
      setError(
        err.response?.data?.message || err.message || "Connection failed"
      );
    }
  }

  function disconnect() {
    micRef.current?.stop();
    micRef.current = null;
    sessionRef.current?.close();
    sessionRef.current = null;
    setStatus("disconnected");
  }

  function handleLogout() {
    disconnect();
    logout?.();
    navigate("/login");
  }

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const isActive = status === "listening" || status === "connecting";
  const canStart = status === "disconnected" || status === "error";

  return (
    <main className="relative min-h-screen bg-[#050505] text-white flex flex-col items-center px-4 py-8 overflow-hidden selection:bg-white selection:text-black">
      {/* Top Spotlight Beam */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[380px] bg-gradient-to-b from-white/15 via-white/5 to-transparent blur-3xl"
      />
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-[160px] bg-gradient-to-b from-white/70 via-white/20 to-transparent blur-[1px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#050505_85%)]" />

      {/* Top-Left Brand Badge */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="absolute top-6 left-6 flex items-center gap-2 text-white/70 z-20"
      >
        <div className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center backdrop-blur-md">
          <span className="text-xs font-bold tracking-tighter">N</span>
        </div>
        <span className="text-xs tracking-[0.3em] text-white/50 hidden sm:inline-block">
          NOVA
        </span>
      </motion.div>

      {/* Top-Right Logout Button */}
      <motion.button
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleLogout}
        className="absolute top-6 right-6 z-20 flex items-center gap-2 h-9 px-3.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white hover:text-black hover:border-white text-white/70 text-xs font-medium backdrop-blur-md transition-all"
      >
        <LogOut size={14} />
        Logout
      </motion.button>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="relative z-10 text-center"
      >
        <p className="text-[11px] tracking-[0.5em] text-neutral-500">
          PERSONAL AI
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold mt-2 tracking-[0.25em] text-white">
          NOVA
        </h1>
      </motion.header>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full max-w-xl">
        {/* Voice Orb */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25, duration: 0.7, ease: "easeOut" }}
          className="relative flex items-center justify-center mt-6"
        >
          {/* Outer pulsing rings when active */}
          <AnimatePresence>
            {isActive && (
              <>
                <motion.div
                  key="ring-1"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    opacity: [0.4, 0, 0.4],
                    scale: [1, 1.35, 1],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute w-56 h-56 rounded-full border border-white/20"
                />
                <motion.div
                  key="ring-2"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    opacity: [0.3, 0, 0.3],
                    scale: [1, 1.5, 1],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.6,
                  }}
                  className="absolute w-56 h-56 rounded-full border border-white/10"
                />
              </>
            )}
          </AnimatePresence>

          {/* Outer ring */}
          <div
            className={`relative w-48 h-48 rounded-full border flex items-center justify-center transition-all duration-500 ${
              status === "listening"
                ? "border-white/30 shadow-[0_0_80px_rgba(255,255,255,0.15)]"
                : status === "connecting"
                ? "border-white/20"
                : "border-white/10"
            }`}
          >
            {/* Inner glowing orb */}
            <motion.div
              animate={
                status === "listening"
                  ? {
                      scale: [1, 1.05, 1],
                      boxShadow: [
                        "0 0 40px rgba(255,255,255,0.15)",
                        "0 0 70px rgba(255,255,255,0.3)",
                        "0 0 40px rgba(255,255,255,0.15)",
                      ],
                    }
                  : status === "connecting"
                  ? { scale: [1, 1.03, 1] }
                  : { scale: 1 }
              }
              transition={
                status === "connecting"
                  ? { duration: 1.2, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
              }
              className="w-32 h-32 rounded-full bg-gradient-to-br from-neutral-800 to-neutral-900 border border-white/20 flex items-center justify-center"
            >
              {status === "connecting" ? (
                <Loader2 size={40} className="text-white/70 animate-spin" />
              ) : status === "listening" ? (
                <Volume2 size={40} className="text-white" />
              ) : (
                <Sparkles size={40} className="text-neutral-400" />
              )}
            </motion.div>
          </div>
        </motion.div>

        {/* Status Text */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="mt-10 text-center"
        >
          <p className="text-lg font-medium capitalize text-white">
            {status === "disconnected"
              ? "Ready"
              : status === "connecting"
              ? "Connecting"
              : status === "listening"
              ? "Listening"
              : status === "error"
              ? "Error"
              : status}
          </p>
          <p className="text-sm text-neutral-500 mt-1.5">
            {status === "listening"
              ? "Speak naturally. NOVA is listening."
              : status === "connecting"
              ? "Establishing secure voice session..."
              : status === "error"
              ? "Something went wrong. Try again."
              : "Tap below to start a voice session."}
          </p>
        </motion.div>

        {/* Primary Action Button */}
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          whileHover={{ scale: canStart ? 1.02 : 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={canStart ? connect : disconnect}
          disabled={status === "connecting"}
          className={`mt-9 h-12 rounded-full px-8 flex items-center gap-3 font-medium text-sm transition-all border disabled:opacity-60 disabled:pointer-events-none ${
            canStart
              ? "bg-white text-black border-white hover:bg-neutral-200"
              : "bg-[#161616] text-white border-white/10 hover:bg-white hover:text-black hover:border-white"
          }`}
        >
          {canStart ? (
            <>
              <Mic size={18} />
              Start conversation
            </>
          ) : status === "connecting" ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <MicOff size={18} />
              End conversation
              <Power size={16} />
            </>
          )}
        </motion.button>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-5 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Conversation */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="w-full mt-12"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-4 rounded-full bg-white/60" />
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
              Conversation
            </h2>
            {messages.length > 0 && (
              <span className="text-[10px] text-neutral-600 ml-1">
                · {messages.length}{" "}
                {messages.length === 1 ? "message" : "messages"}
              </span>
            )}
          </div>

          {/* Scrollable, scrollbar-hidden container */}
          <div
            ref={scrollRef}
            className="max-h-64 overflow-y-auto space-y-2.5 pr-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            <AnimatePresence initial={false}>
              {messages.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-8 text-center border border-dashed border-white/10 rounded-xl"
                >
                  <Sparkles size={20} className="text-neutral-600 mb-2" />
                  <p className="text-xs text-neutral-500">
                    No transcripts yet.
                  </p>
                  <p className="text-[11px] text-neutral-600 mt-1">
                    Start a conversation and your messages will appear here.
                  </p>
                </motion.div>
              ) : (
                messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className="flex items-start gap-2.5 group"
                  >
                    {/* Avatar */}
                    <div className="flex-shrink-0 w-7 h-7 rounded-full border border-white/10 bg-white/5 flex items-center justify-center mt-0.5">
                      <span className="text-[10px] font-bold text-white/70">
                        N
                      </span>
                    </div>

                    {/* Bubble */}
                    <div className="relative flex-1 rounded-2xl rounded-tl-md bg-[#111111] border border-white/10 px-4 py-2.5 group-hover:border-white/20 transition-colors">
                      <p className="text-sm text-neutral-200 leading-relaxed">
                        {message}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.section>
      </div>
    </main>
  );
}