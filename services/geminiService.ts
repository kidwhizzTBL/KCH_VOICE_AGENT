import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";

let chatSession: Chat | null = null;

// Initialize the API client
// Note: In a real production app, you might handle the key differently.
// We strictly follow the instruction to use process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const initializeChat = async () => {
  try {
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7, // Professional but conversational
        topK: 40,
        topP: 0.95,
      },
    });
    return true;
  } catch (error) {
    console.error("Failed to initialize chat session:", error);
    return false;
  }
};

export const sendMessage = async (message: string): Promise<AsyncGenerator<string, void, unknown>> => {
  if (!chatSession) {
    await initializeChat();
  }

  if (!chatSession) {
    throw new Error("Chat session could not be initialized.");
  }

  // Create a generator to yield chunks of text
  async function* streamGenerator() {
    if (!chatSession) return;
    
    try {
        const result = await chatSession.sendMessageStream({ message });
        
        for await (const chunk of result) {
            const c = chunk as GenerateContentResponse;
            if (c.text) {
                yield c.text;
            }
        }
    } catch (e) {
        console.error("Error sending message", e);
        throw e;
    }
  }

  return streamGenerator();
};

export const resetChat = () => {
  chatSession = null;
};