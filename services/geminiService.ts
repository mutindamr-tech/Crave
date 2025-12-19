import { GoogleGenAI, Type } from "@google/genai";
import { Coordinates, SearchResult, PlaceSource } from "../types";

export const ensureApiKey = async () => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if(!hasKey) {
          await (window as any).aistudio.openSelectKey();
      }
  }
};

const getAiClient = async () => {
  await ensureApiKey();
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const searchPlaces = async (query: string, location?: Coordinates): Promise<SearchResult> => {
  const ai = await getAiClient();
  
  // Using gemini-2.5-flash for fast structured JSON responses
  const model = "gemini-2.5-flash";

  const prompt = `You are a helpful AI food critic and city guide.
  User Query: "${query}"
  User Location: ${location ? `${location.latitude}, ${location.longitude}` : "Nairobi, Kenya"}
  
  Return a JSON object with:
  1. "text": A brief, witty summary of the search results (max 2 sentences).
  2. "places": An array of 3-5 recommended places matching the query.
  
  Each place object must have:
  - "title": Name of the place.
  - "description": Short, punchy description (max 10 words).
  - "vibe": A hashtag style vibe (e.g. #Cozy, #Rooftop, #HiddenGem).
  - "status": One of ["Open", "Busy", "Closed", "Wait", "Full"].
  - "latitude": Approximate latitude (near user location).
  - "longitude": Approximate longitude (near user location).
  - "offerLabel": Optional short text like "Happy Hour" or "20% Off" (randomly assign to some).
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          places: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                vibe: { type: Type.STRING },
                status: { type: Type.STRING },
                latitude: { type: Type.NUMBER },
                longitude: { type: Type.NUMBER },
                offerLabel: { type: Type.STRING, nullable: true },
              },
              required: ["title", "description", "vibe", "status", "latitude", "longitude"]
            }
          }
        }
      }
    }
  });

  const json = JSON.parse(response.text || "{}");
  
  // Map to PlaceSource type
  const places: PlaceSource[] = (json.places || []).map((p: any, i: number) => ({
    id: `gemini-place-${i}-${Date.now()}`,
    title: p.title,
    uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.title)}`,
    vibe: p.vibe || '#Vibe',
    description: p.description,
    status: (['Open', 'Busy', 'Closed', 'Wait', 'Full'].includes(p.status) ? p.status : 'Open') as any,
    location: {
      latitude: p.latitude || (location?.latitude || -1.2921) + (Math.random() * 0.01 - 0.005),
      longitude: p.longitude || (location?.longitude || 36.8219) + (Math.random() * 0.01 - 0.005),
    },
    address: "Location from AI Search",
    phone: "+254 7XX XXX XXX",
    hasOffers: !!p.offerLabel,
    offerLabel: p.offerLabel || undefined
  }));

  return {
    text: json.text || "Here are some places I found for you.",
    places
  };
};

export const generateCreativeImage = async (prompt: string, size: '1K' | '2K' | '4K'): Promise<string> => {
    const ai = await getAiClient();
    // Use gemini-3-pro-image-preview for high quality if requested, otherwise flash-image
    const model = size === '1K' ? 'gemini-2.5-flash-image' : 'gemini-3-pro-image-preview'; 
    
    const response = await ai.models.generateContent({
        model,
        contents: {
            parts: [{ text: prompt }]
        },
        config: {
             imageConfig: size !== '1K' ? { imageSize: size } : undefined
        }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No image generated");
};

export const editCreativeImage = async (base64Image: string, mimeType: string, prompt: string): Promise<string> => {
    const ai = await getAiClient();
    const model = 'gemini-2.5-flash-image';
    
    const response = await ai.models.generateContent({
        model,
        contents: {
            parts: [
                { inlineData: { data: base64Image, mimeType } },
                { text: prompt }
            ]
        }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No image generated");
}

export const generateCreativeVideo = async (base64Image: string, mimeType: string): Promise<string> => {
    const ai = await getAiClient();
    const model = 'veo-3.1-fast-generate-preview';
    
    let operation = await ai.models.generateVideos({
        model,
        image: {
            imageBytes: base64Image,
            mimeType
        },
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: '16:9'
        }
    });

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({operation: operation});
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed");

    // Must append API key when fetching from the download link
    const vidResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await vidResponse.blob();
    return URL.createObjectURL(blob);
}