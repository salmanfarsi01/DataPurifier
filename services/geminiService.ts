
import { GoogleGenAI, Type } from "@google/genai";
import { Dataset, AIInsight } from "../types";

export const getAIInsights = async (dataset: Dataset): Promise<AIInsight> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const summary = {
    filename: dataset.filename,
    shape: dataset.shape,
    columns: dataset.stats.map(s => ({
      name: s.name,
      type: s.type,
      missing: s.missing,
      unique: s.unique,
      mean: s.mean,
      median: s.median
    })),
    sample: dataset.data.slice(0, 5)
  };

  const prompt = `Analyze this dataset summary and provide an evaluative interpretation. 
  Focus on identifying:
  1. The "Good Side": What parts of the data are high quality, show strong patterns, or are ready for modeling?
  2. The "Bad Side": Where is the data noisy, biased, or suffering from quality issues like outliers or high missingness?
  
  Dataset Summary:
  ${JSON.stringify(summary, null, 2)}
  
  Output the analysis in JSON format.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: { type: Type.STRING },
            goodSide: { 
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Positive aspects, high quality columns, or strong statistical trends."
            },
            badSide: { 
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Data quality issues, biases, anomalies, or messy columns."
            },
            keyInsights: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            suggestedSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["overview", "goodSide", "badSide", "keyInsights", "suggestedSteps"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      overview: "Failed to generate AI insights. Please check your connection or API configuration.",
      goodSide: [],
      badSide: [],
      keyInsights: [],
      suggestedSteps: []
    };
  }
};
