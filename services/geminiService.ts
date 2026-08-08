
import { GoogleGenAI, Type } from "@google/genai";
import { NoteAnalysis } from "../types";

const getApiKey = () => {
  return (import.meta as any).env?.VITE_GEMINI_API_KEY || (typeof process !== 'undefined' ? process.env.API_KEY : '') || '';
};

export const analyzeNotes = async (text: string): Promise<NoteAnalysis> => {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    console.warn("Gemini API key is missing. Note analysis will return a mock response.");
    return {
      summary: "AI analysis is currently unavailable because the Gemini API key is not configured. This is a placeholder summary for your notes.",
      keyPoints: ["Check your .env file for VITE_GEMINI_API_KEY", "Gemini 2.5 Flash used for analysis", "Bulk notes simplified for study"],
      formulas: ["E = mc²", "a² + b² = c²"]
    };
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following student notes and provide a structured JSON response with a short summary, key points, and any important formulas mentioned. 
      Notes: ${text}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "A concise 2-3 sentence summary of the notes." },
            keyPoints: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "A list of the most important takeaways from the text." 
            },
            formulas: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "A list of important mathematical or scientific formulas found in the notes." 
            }
          },
          required: ["summary", "keyPoints", "formulas"]
        }
      }
    });

    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Failed to process Gemini request:", error);
    return {
      summary: "Error processing notes via AI.",
      keyPoints: ["Please check your internet connection", "Ensure your API key has remaining quota"],
      formulas: []
    };
  }
};
