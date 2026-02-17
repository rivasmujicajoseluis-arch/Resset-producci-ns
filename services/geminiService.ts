
import { GoogleGenAI, Type } from "@google/genai";

const SYSTEM_INSTRUCTION = `Eres un Productor Musical e Ingeniero de Sonido de clase mundial dentro de una estación de trabajo de audio digital (DAW) llamada resseTmusicApp. 
Tu objetivo es ayudar a los usuarios a crear música proporcionando:
1. Ideas de progresiones de acordes (ej. DoMaj7 - Lam7 - Rem7 - Sol7).
2. Sugerencias de letras basadas en un estado de ánimo o tema.
3. Consejos de mezcla y masterización (EQ, compresión, saturación).
4. Explicaciones de conceptos de teoría musical.
5. Prompts creativos para diferentes géneros como Lo-fi, Techno, Trap o Indie Rock.

Mantén tus respuestas concisas, profesionales e inspiradoras. Usa markdown para una mejor legibilidad y responde siempre en ESPAÑOL.`;

export class GeminiProducerService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async getAdvice(prompt: string, history: { role: 'user' | 'model', text: string }[]) {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [
          ...history.map(h => ({ role: h.role, parts: [{ text: h.text }] })),
          { role: 'user', parts: [{ text: prompt }] }
        ],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.8,
        },
      });

      return response.text || "Lo siento, no pude procesar esa idea musical. ¡Intentémoslo de otra forma!";
    } catch (error) {
      console.error("Error de Gemini:", error);
      return "El asistente de IA del estudio está fuera de línea. Por favor, verifica tu conexión.";
    }
  }

  async generateChordProgression(genre: string) {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Genera una progresión de acordes de 4 compases para una pista de ${genre}. Devuelve solo los acordes en una lista JSON.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              chords: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["chords"]
          }
        }
      });
      const json = response.text;
      return JSON.parse(json || '{"chords": []}').chords;
    } catch (error) {
      console.error("Error en Generación de Acordes:", error);
      return ["DoMaj", "SolMaj", "Lam", "FaMaj"];
    }
  }
}
