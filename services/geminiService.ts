
import { GoogleGenAI, Type } from "@google/genai";
// Fix: Add missing imports for types
import { Professor, Timetable, TimetableEntry } from '../types';

// IMPORTANT: This key is managed by the execution environment.
// Do not hardcode or manage it in the UI.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found in environment variables. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const suggestAlternativeSlots = async (
  timetable: Timetable,
  conflictingEntry: TimetableEntry,
  professor: Professor
): Promise<{ day: string, period: number }[]> => {
  if (!API_KEY) {
    return [];
  }

  const prompt = `
    Given the current master timetable, suggest three alternative slots for a class for professor ${professor.name}.

    The current master timetable is (in JSON format):
    ${JSON.stringify(timetable, null, 2)}

    A conflict occurred when trying to schedule Professor ${professor.name} for Class ID ${conflictingEntry.classId} on ${conflictingEntry.day} at period ${conflictingEntry.period}.

    Find three empty slots for this professor. An empty slot means no other class is scheduled for that professor at that time.
    Return the suggestions as a JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  period: { type: Type.INTEGER },
                },
                required: ["day", "period"],
              }
            }
          }
        },
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return result.suggestions || [];
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return [];
  }
};
