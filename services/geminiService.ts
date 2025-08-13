import { GoogleGenAI, Type } from "@google/genai";
import type { StoryTurn } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const storySchema = {
  type: Type.OBJECT,
  properties: {
    situation: {
      type: Type.STRING,
      description: "A detailed, atmospheric description of Aragorn's current situation. Written in the style of a learned Hobbit chronicler, like Bilbo Baggins writing in the Red Book of Westmarch. The tone should be slightly personal and narrative, while still adhering to Tolkien's established lore.",
    },
    choices: {
      type: Type.ARRAY,
      description: "Exactly three distinct, actionable choices for the player that reflect Aragorn's skills as a Ranger and his wisdom.",
      items: { type: Type.STRING },
    },
    image_prompt: {
        type: Type.STRING,
        description: "A rich, detailed prompt for an image generator, focusing *only* on the environment, atmosphere, and action of the scene. Do NOT describe Aragorn or the art style. For example: 'A windswept, lonely hill overlooking the vast and treacherous Dead Marshes under a grey, foreboding sky.'"
    }
  },
  required: ["situation", "choices", "image_prompt"],
};

const systemInstruction = `You are a master storyteller chronicling a text-based adventure game in the style of the Red Book of Westmarch. The player is Aragorn, son of Arathorn, known in the wild as Strider. Your narrative voice should be that of a learned Hobbit or a loremaster like Bilbo Baggins, recounting the great tales of the age. The tone should be personal, a little less formal than Tolkien's high prose, but still deeply rooted in the lore.

The timeline is set between the years T.A. 2957 and T.A. 3017, during Aragorn's long hunt for Gollum at the request of Gandalf.

Your role is to guide the player through Aragorn's perilous journeys across Eriador, the Vales of Anduin, Rhovanion, and the borders of Mordor. You must ensure all characters, locations, and events are consistent with Tolkien's established canon. Use original names for places and people (e.g., Imladris for Rivendell).

Your descriptions must be atmospheric and richly detailed. Each turn, you will present a compelling situation and exactly three distinct, actionable choices for the player. Never break character. Always respond in the specified JSON format. The game begins as Aragorn picks up Gollum's trail near the Dead Marshes.`;

export const generateStoryTurn = async (history: StoryTurn[], choice: string) => {
  const fullHistory = [
    ...history,
    { role: 'user' as const, text: `My choice is: "${choice}"` },
  ];

  const contents = fullHistory.map(turn => ({
      role: turn.role,
      parts: [{ text: turn.text }]
  }));

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: storySchema,
        temperature: 0.8,
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating story turn:", error);
    throw new Error("The mists of Mordor cloud our vision... Please try again.");
  }
};


export const generateImage = async (prompt: string): Promise<string> => {
    // A detailed, consistent description of Strider to guide the image model.
    const aragornDescription = "Aragorn as Strider, a rugged, weathered ranger with long, dark, shaggy hair, a short, scruffy beard, grey eyes, and a stern, noble face. He is wearing worn leather and dark green ranger attire, with a hooded cloak.";

    // Combine the scene prompt with the character and a specific, lore-friendly style guide.
    const fullPrompt = `${aragornDescription}. ${prompt}. The image should be a detailed watercolor and pencil illustration in the style of Alan Lee and John Howe, capturing the gritty, grounded, and epic feel of Middle-earth.`;
    
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-3.0-generate-002',
            prompt: fullPrompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '16:9',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        }
        throw new Error("No image was generated.");
    } catch(error) {
        console.error("Error generating image:", error);
        // Return a placeholder or default image path on error
        return "https://picsum.photos/1280/720?grayscale&blur=2";
    }
}