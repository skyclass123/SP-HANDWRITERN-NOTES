import { GoogleGenAI } from "@google/genai";

export async function generateImage(prompt: string): Promise<string | null> {
  // Use the API key from environment variables
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: prompt,
    });
    
    // Iterate through parts to find the image part
    if (response.candidates && response.candidates.length > 0) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }
    return null;
  } catch (e) {
    console.error("Image generation error:", e);
    throw e;
  }
}

export async function editImage(base64Image: string, prompt: string): Promise<string | null> {
   const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
   
   // Detect mimeType if present in data URL
   let mimeType = 'image/png';
   if (base64Image.startsWith('data:')) {
       const matches = base64Image.match(/^data:(.+);base64,/);
       if (matches && matches[1]) {
           mimeType = matches[1];
       }
   }

   // Ensure base64 string is clean (remove data:image/...;base64, prefix if present for the API call)
   const cleanBase64 = base64Image.includes('base64,') 
      ? base64Image.split('base64,')[1] 
      : base64Image;
   
   try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { 
              inlineData: { 
                  mimeType: mimeType, 
                  data: cleanBase64 
              } 
          },
          { text: prompt }
        ]
      }
    });

    if (response.candidates && response.candidates.length > 0) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }
    return null;
   } catch (e) {
     console.error("Image edit error:", e);
     throw e;
   }
}