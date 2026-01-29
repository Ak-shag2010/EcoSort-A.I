
import { GoogleGenAI, Type } from "@google/genai";
import { EWasteCategory, ClassificationResult } from "../types";

const API_KEY = process.env.API_KEY || '';

export const classifyEWaste = async (base64Image: string): Promise<ClassificationResult> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image
            }
          },
          {
            text: "Classify this electronic waste item. Identify if it is primarily Metal (circuit boards, wires, casings), Plastic (keyboard shells, monitors, computer cases), or a Battery (lithium-ion, button cells, power packs). Provide the confidence level and a short explanation."
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            enum: Object.values(EWasteCategory),
            description: "The primary category of the e-waste item."
          },
          confidence: {
            type: Type.NUMBER,
            description: "A value between 0 and 1 indicating confidence."
          },
          explanation: {
            type: Type.STRING,
            description: "Short reason for this classification."
          },
          detectedObject: {
            type: Type.STRING,
            description: "Name of the specific object detected."
          }
        },
        required: ["category", "confidence", "explanation", "detectedObject"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text || '{}');
    return {
      ...result,
      timestamp: Date.now()
    };
  } catch (error) {
    console.error("Failed to parse classification result", error);
    return {
      category: EWasteCategory.UNKNOWN,
      confidence: 0,
      explanation: "Unable to analyze image.",
      detectedObject: "Unknown",
      timestamp: Date.now()
    };
  }
};
