import { GoogleGenAI } from "@google/genai";
import { Protocol, PayloadType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getHackerReaction = async (content: string, protocol: Protocol, type: PayloadType): Promise<string> => {
  if (!process.env.API_KEY) {
    if (protocol === Protocol.HTTP) {
      return type === PayloadType.LOGIN 
        ? "JACKPOT! I have your password! (API Key missing)"
        : "I see your messages! (API Key missing)";
    } else {
      return "I can't read this encrypted junk! (API Key missing)";
    }
  }

  const isHttp = protocol === Protocol.HTTP;
  const isLogin = type === PayloadType.LOGIN;
  
  let prompt = "";

  if (isHttp) {
    if (isLogin) {
      prompt = `You are a hacker who just intercepted a plaintext HTTP login request with password: "${content}". 
      React with extreme excitement, evil laughter, and mention specifically that you now own their account. 
      Keep it under 20 words.`;
    } else {
      prompt = `You are a hacker who just intercepted a plaintext HTTP chat message: "${content}". 
      React with mockery about their privacy and laugh at the specific content of the message. 
      Keep it under 20 words.`;
    }
  } else {
    // HTTPS
    prompt = `You are a hacker who just intercepted an encrypted HTTPS packet. You see only random hashes like "${content.substring(0, 10)}...".
    React with anger, frustration, and defeat because you cannot read the ${isLogin ? 'password' : 'message'}. 
    Keep it under 20 words.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        maxOutputTokens: 50,
        temperature: 0.9,
      }
    });
    return response.text || (isHttp ? "Too easy!" : "Curses! Encrypted!");
  } catch (error) {
    console.error("Gemini API Error:", error);
    return isHttp 
      ? "I see everything you type! (AI unavailable)" 
      : "I can't read this! (AI unavailable)";
  }
};