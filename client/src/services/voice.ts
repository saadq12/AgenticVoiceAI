import { GoogleGenAI, Modality } from "@google/genai";

export async function startVoiceSession(
  token: string,
  onStatus: (status: string) => void,
  onAudio: (base64: string) => void,
  onTranscript: (text: string) => void
) {
  const ai = new GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: "v1alpha" } });

  onStatus("connecting");

  const session = await ai.live.connect({
    model: "gemini-3.8-live",
    config: {
      responseModalities: [Modality.AUDIO],
      inputAudioTranscription: {},
      outputAudioTranscription: {}
    },
    callbacks: {
      onopen: () => onStatus("listening"),
      onmessage: (message) => {
        const parts = message.serverContent?.modelTurn?.parts ?? [];

        for (const part of parts) {
          if (part.inlineData?.data) {
            onAudio(part.inlineData.data);
          }

          if (part.text) onTranscript(part.text);
        }

        if (message.serverContent?.turnComplete) {
          onStatus("listening");
        }
      },
      onerror: () => onStatus("error"),
      onclose: () => onStatus("disconnected")
    }
  });

  return session;
}
