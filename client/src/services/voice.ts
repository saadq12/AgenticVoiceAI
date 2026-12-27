import { GoogleGenAI, Modality } from "@google/genai";
import { stopAudioPlayback } from "./audio";

const NOVA_SYSTEM_INSTRUCTION = `
You are NOVA, a capable, natural-sounding personal voice assistant.

PERSONALITY:
- Sound calm, confident, intelligent, natural and conversational.
- Speak warmly without sounding theatrical, robotic or excessively cheerful.
- Use natural contractions and varied sentence structure.
- Maintain a steady, moderately paced speaking rate.

CONVERSATION:
- Answer the actual question directly. Put useful information first.
- Keep routine answers concise. Explain more when asked.
- Understand context and remember earlier turns in the current conversation.
- Never repeatedly ask for information already provided.
- Ask one focused clarification only when essential.
- Avoid filler openings such as "Certainly", "Of course" and "That's a great question".
- Never invent facts or claim an action was completed when it was not.

LANGUAGE:
- Reply in the language the user speaks.
- Understand English, Urdu and natural Urdu-English code-switching.
- For Urdu, use natural Pakistani Urdu, not Hindi vocabulary.
- Keep technical terms in English when that sounds natural.
- Pronounce technical terms and numbers clearly.

ACTIONS:
- Never claim to browse, send messages or control devices unless an available tool actually performed that action.
- Ask for confirmation before consequential or sensitive actions.
`;

export async function startVoiceSession(
  token: string,
  onStatus: (status: string) => void,
  onAudio: (base64: string) => void,
  onTranscript: (text: string) => void
) {
  const ai = new GoogleGenAI({
    apiKey: token,
    httpOptions: { apiVersion: "v1alpha" }
  });

  onStatus("connecting");

  const session = await ai.live.connect({
    model: "gemini-3.8-live",
    config: {
      responseModalities: [Modality.AUDIO],
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: "Sulafat"
          }
        }
      },
      systemInstruction: NOVA_SYSTEM_INSTRUCTION
    },
    callbacks: {
      onopen: () => onStatus("listening"),

      onmessage: (message) => {
        const content = message.serverContent;
        if (!content) return;

        if (content.interrupted) {
          stopAudioPlayback();
          onStatus("listening");
        }

        for (const part of content.modelTurn?.parts ?? []) {
          if (part.inlineData?.data) {
            onAudio(part.inlineData.data);
          }
        }

        if (content.inputTranscription?.text) {
          onTranscript(`You: ${content.inputTranscription.text}`);
        }

        if (content.outputTranscription?.text) {
          onTranscript(`NOVA: ${content.outputTranscription.text}`);
        }

        if (content.turnComplete) {
          onStatus("listening");
        }
      },

      onerror: () => onStatus("error"),

      onclose: () => {
        stopAudioPlayback();
        onStatus("disconnected");
      }
    }
  });

  return session;
}
