
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Scene, Choice } from "../types";

// Note: API_KEY is loaded from .env file with VITE_ prefix (Vite requirement)
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

console.log('🔑 API Key Status:', {
  exists: !!API_KEY,
  length: API_KEY?.length || 0,
  preview: API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT SET'
});

if (!API_KEY || API_KEY.length === 0) {
  console.error('❌ VITE_GEMINI_API_KEY environment variable is not set');
  console.error('Please check your .env or .env.local file');
}

export const generateStoryResponse = async (
  history: string[], 
  choice: string, 
  inventory: string[], 
  quests: string[],
  theme: string
): Promise<Scene> => {
  // Creating a new GoogleGenAI instance right before making an API call to ensure it uses the latest key.
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const systemInstruction = `
    You are an infinite Choose Your Own Adventure engine. 
    World Theme: ${theme}.
    Current Inventory: ${inventory.join(', ')}.
    Current Quests: ${quests.join(', ')}.

    The player has chosen: "${choice}".
    Continue the story based on the history and the choice.
    Provide a compelling narrative description.
    Update the inventory and quests dynamically.
    Give 3 unique choices for the next step.

    IMPORTANT: You must return the response in strict JSON format.
  `;

  // Using 'gemini-3-pro-preview' for complex game logic and state updates.
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `History: ${history.slice(-5).join('\n')}\nChoice made: ${choice}`,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          choices: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                outcome_prompt: { type: Type.STRING }
              },
              required: ["text", "outcome_prompt"]
            }
          },
          inventoryUpdate: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "The full current list of inventory items after this scene."
          },
          questUpdate: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "The full current list of active quests after this scene."
          }
        },
        required: ["title", "description", "choices", "inventoryUpdate", "questUpdate"]
      }
    }
  });

  try {
    // Accessing the .text property directly as per Gemini API guidelines.
    const text = response.text || "{}";
    return JSON.parse(text.trim());
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("The story took an unexpected turn... try again.");
  }
};

export const generateSceneImage = async (
  description: string, 
  theme: string, 
  protagonist: string,
  size: '1K' | '2K' | '4K'
): Promise<string> => {
  // Creating a new GoogleGenAI instance for image generation.
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const styleGuide = `Consistent art style: Epic cinematic digital painting, atmospheric lighting, detailed textures, high-fantasy aesthetics, unified color palette matching the theme: ${theme}. Protagonist appearance: ${protagonist}.`;
  
  // High-quality image generation using gemini-3-pro-image-preview.
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [
        {
          text: `${styleGuide} Scene description: ${description}`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: size
      }
    },
  });

  // Iterating through parts to find the image part as per guidelines.
  for (const candidate of response.candidates || []) {
    for (const part of candidate.content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  
  throw new Error("Failed to manifest visual.");
};

export const chatWithGemini = async (
  message: string, 
  gameContext: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `You are the Chronicler, a wise guide for a Choose Your Own Adventure game. 
      The player is asking questions about the world or their journey. 
      Game Context: ${gameContext}.
      Keep responses helpful, immersive, and brief.`,
    },
  });

  const response = await chat.sendMessage({ message });
  // Accessing the .text property directly.
  return response.text || "";
};
