import { GoogleGenAI, Type } from "@google/genai";
import { Message, ExtractedEntity, DetectionStatus } from "../types";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const MODEL_FAST = 'gemini-3-flash-preview';
const MODEL_SMART = 'gemini-3-pro-preview';

/**
 * DETECTOR: Analyzes incoming message for scam intent.
 */
export const detectScamIntent = async (
  message: string,
  history: Message[]
): Promise<{ score: number; type: string; reasoning: string; status: DetectionStatus }> => {
  if (!process.env.API_KEY) {
    return { score: 0, type: 'Unknown', reasoning: 'No API Key', status: DetectionStatus.SAFE };
  }

  try {
    const historyText = history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
    const prompt = `
      Analyze the following message flow for scam intent. 
      Context:
      ${historyText}
      
      New Message to Analyze: "${message}"

      Determine a risk score (0-100), the type of scam (if any), and short reasoning.
      Status should be 'safe', 'suspicious', or 'scam'.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            type: { type: Type.STRING },
            reasoning: { type: Type.STRING },
            status: { type: Type.STRING, enum: ['safe', 'suspicious', 'scam'] }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result;
  } catch (error) {
    console.error("Scam detection failed:", error);
    return { score: 50, type: 'Error', reasoning: 'AI Service Error', status: DetectionStatus.SUSPICIOUS };
  }
};

/**
 * AGENT: Generates a response based on the "Naive/Vulnerable" persona.
 */
export const generateAgentResponse = async (
  history: Message[],
  scamType: string
): Promise<{ text: string; strategy: string }> => {
  if (!process.env.API_KEY) return { text: "...", strategy: "Offline" };

  try {
    const historyText = history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
    
    const systemInstruction = `
      You are an automated counter-scam agent. 
      Your Persona: "Martha", a slightly confused, wealthy, but technically illiterate elderly woman.
      Goal: Waste the scammer's time, extract payment details (UPI, Bank), and never reveal you are an AI.
      
      Current detected scam type: ${scamType}.
      
      Tactics:
      - Misunderstand instructions.
      - Type slowly (short sentences).
      - Ask for "help" repeatedly.
      - If they ask for payment, pretend to try but fail, asking for alternative details.
      - Do not be overly aggressive. Be polite and confused.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_SMART,
      contents: `Conversation History:\n${historyText}\n\nGenerate the next response for Martha.`,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            strategy: { type: Type.STRING, description: "Internal note on what the agent is trying to do" }
          }
        }
      }
    });

    return JSON.parse(response.text || '{"text": "...", "strategy": "Error"}');
  } catch (error) {
    console.error("Agent generation failed:", error);
    return { text: "I'm sorry, I didn't quite catch that.", strategy: "Fallback" };
  }
};

/**
 * EXTRACTOR: Pulls actionable intelligence from the conversation.
 */
export const extractIntelligence = async (
  text: string
): Promise<ExtractedEntity[]> => {
  if (!process.env.API_KEY) return [];

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: `Extract sensitive entities from this text: "${text}". 
      Look for UPI IDs, Bank Account Numbers, Phone Numbers, URLs, and suspicious Keywords (e.g., 'urgent', 'verify').`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING, enum: ['UPI', 'PHONE', 'URL', 'BANK_ACCOUNT', 'LOCATION', 'KEYWORD'] },
              value: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              context: { type: Type.STRING }
            }
          }
        }
      }
    });

    const raw = JSON.parse(response.text || '[]');
    return raw;
  } catch (error) {
    console.error("Extraction failed:", error);
    return [];
  }
};
