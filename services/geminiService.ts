import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getPerfumeConsultation = async (userQuery: string, availablePerfumes: string[]): Promise<string> => {
  if (!apiKey) return "AI Consultation is currently unavailable (Missing API Key).";

  try {
    const systemPrompt = `
      You are the Master Perfumer for GF Perfumes SD, a luxury fragrance brand.
      Your tone is sophisticated, evocative, and helpful.
      The user will describe their mood, preferred scents, or occasion.
      You must recommend fragrances from our collection.
      
      Our Collection List:
      ${availablePerfumes.join(', ')}

      Provide a short, poetic recommendation explaining why a specific scent matches their request.
      Keep it under 100 words.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userQuery,
      config: {
        systemInstruction: systemPrompt,
      }
    });

    return response.text || "I apologize, I could not conjure a scent recommendation at this moment.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The spirits of the scents are quiet today. Please try again later.";
  }
};
