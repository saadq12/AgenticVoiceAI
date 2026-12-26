import { useRef, useState } from "react";
import { Mic, MicOff, Power, Volume2 } from "lucide-react";
import api from "../services/api";
import { startVoiceSession } from "../services/voice";
import { createMicrophone, playAudio } from "../services/audio";

export default function VoicePage() {
  const [status, setStatus] = useState("disconnected");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const sessionRef = useRef<any>(null);
  const micRef = useRef<{ stop: () => void } | null>(null);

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
            mimeType: "audio/pcm;rate=16000"
          }
        });
      });

      micRef.current = mic;
      setStatus("listening");
    } catch (err: any) {
      setStatus("error");
      setError(err.response?.data?.message || err.message || "Connection failed");
    }
  }

  function disconnect() {
    micRef.current?.stop();
    micRef.current = null;
    sessionRef.current?.close();
    sessionRef.current = null;
    setStatus("disconnected");
  }

  return (
    <main className="min-h-screen bg-[#080b14] text-white flex flex-col items-center px-5 py-10">
      <header className="text-center">
        <p className="text-sm tracking-[0.5em] text-cyan-400">PERSONAL AI</p>
        <h1 className="text-5xl font-semibold mt-3 tracking-widest">NOVA</h1>
        <p className="text-gray-400 mt-3">Your voice-first AI assistant</p>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-xl">
        <div className={`w-52 h-52 rounded-full border border-cyan-400/30 flex items-center justify-center transition-all duration-500 ${status === "listening" ? "shadow-[0_0_70px_#0891b255] scale-105" : ""}`}>
          <div className={`w-36 h-36 rounded-full bg-gradient-to-br from-cyan-400/30 to-blue-700/30 border border-cyan-300/40 flex items-center justify-center ${status === "listening" ? "animate-pulse" : ""}`}>
            <Volume2 size={48} className="text-cyan-300" />
          </div>
        </div>

        <p className="mt-10 text-lg capitalize text-cyan-300">{status}</p>
        <p className="text-sm text-gray-500 mt-2">
          {status === "listening" ? "Speak naturally. NOVA is listening." : "Connect to start your voice session."}
        </p>

        <button
          onClick={status === "disconnected" || status === "error" ? connect : disconnect}
          disabled={status === "connecting"}
          className="mt-9 flex items-center gap-3 rounded-full px-8 py-4 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-semibold transition"
        >
          {status === "disconnected" || status === "error" ? <Mic /> : <MicOff />}
          {status === "connecting" ? "Connecting..." : status === "disconnected" || status === "error" ? "Start conversation" : "End conversation"}
          {status !== "disconnected" && status !== "error" && <Power size={18} />}
        </button>

        {error && <p className="text-red-400 text-sm mt-5">{error}</p>}

        <section className="w-full mt-12 space-y-3">
          <h2 className="text-sm uppercase tracking-widest text-gray-500">Conversation</h2>
          <div className="max-h-52 overflow-y-auto space-y-2">
            {messages.map((message, index) => (
              <p key={index} className="bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-gray-200">
                {message}
              </p>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
