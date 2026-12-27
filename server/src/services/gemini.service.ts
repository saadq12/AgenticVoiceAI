import { GoogleGenAI, Modality } from "@google/genai";
import { env } from "../config/env.js";

const ai = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY,
  apiVersion: "v1alpha"
});

export async function createVoiceSession(userName: string) {
  const model = "gemini-3.8-live";

  const token = await ai.authTokens.create({
    config: {
      uses: 1,
      liveConnectConstraints: {
        model,
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: `
You are NOVA, a personal autonomous voice assistant.
You are speaking with ${userName}.
Communicate naturally and concisely.
Understand English and Urdu.
Never claim to execute an action without actually executing it.
Ask for confirmation before sensitive actions.
You can only execute tools explicitly provided to you.
`
        }
      }
    }
  });

  if (!token.name) throw new Error("Gemini token creation failed");

  return {
    token: token.name,
    model
  };
}
