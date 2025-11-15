import { GoogleGenAI, Type } from "@google/genai";
import { PredictionResult } from '../types';

const getGeminiApiKey = (): string => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable not set");
    }
    return apiKey;
};

export const getWeatherPrediction = async (
  temperature: number,
  humidity: number,
  windSpeed: number
): Promise<PredictionResult> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });

    const prompt = `
      Analyze the following weather data:
      - Temperature: ${temperature}°C
      - Humidity: ${humidity}%
      - Wind Speed: ${windSpeed} km/h

      Based on these inputs, predict whether the weather is "Sunny" or "Rainy".
      Provide your prediction in a JSON format with probabilities for each outcome and a confidence score.
      The confidence should be the higher of the two probabilities.
      The sum of sunnyProbability and rainyProbability must be 1.0.
    `;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            result: {
              type: Type.STRING,
              description: "The predicted weather condition, either 'Sunny' or 'Rainy'.",
              enum: ["Sunny", "Rainy"],
            },
            confidence: {
              type: Type.NUMBER,
              description: "The confidence level of the prediction, from 0.0 to 1.0.",
            },
            sunnyProbability: {
              type: Type.NUMBER,
              description: "The probability of the weather being sunny, from 0.0 to 1.0.",
            },
            rainyProbability: {
              type: Type.NUMBER,
              description: "The probability of the weather being rainy, from 0.0 to 1.0.",
            },
          },
          required: ["result", "confidence", "sunnyProbability", "rainyProbability"],
        },
      },
    });

    const jsonText = response.text.trim();
    const prediction = JSON.parse(jsonText) as PredictionResult;

    // Validate the prediction logic
    if (prediction.result !== (prediction.sunnyProbability > prediction.rainyProbability ? 'Sunny' : 'Rainy')) {
      console.warn("Gemini result differs from probability calculation. Adjusting for consistency.");
      prediction.result = prediction.sunnyProbability > prediction.rainyProbability ? 'Sunny' : 'Rainy';
      prediction.confidence = Math.max(prediction.sunnyProbability, prediction.rainyProbability);
    }

    return prediction;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get weather prediction from AI model.");
  }
};
