
import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const fileToDataParts = async (file: File): Promise<{ base64Data: string; mimeType: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            const [header, data] = result.split(',');
            if (!header || !data) {
                reject(new Error("Invalid file format"));
                return;
            }
            const mimeType = header.match(/:(.*?);/)?.[1] || file.type;
            resolve({ base64Data: data, mimeType });
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
};

export const removePlaygroundFromImage = async (imageFile: File, prompt: string): Promise<string> => {
    try {
        const { base64Data, mimeType } = await fileToDataParts(imageFile);

        const imagePart = {
            inlineData: {
                data: base64Data,
                mimeType: mimeType,
            },
        };

        const textPart = {
            text: prompt,
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [imagePart, textPart],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                const imageMimeType: string = part.inlineData.mimeType;
                return `data:${imageMimeType};base64,${base64ImageBytes}`;
            }
        }
        
        const textResponse = response.text;
        if(textResponse) {
             throw new Error(`Model returned text instead of an image: "${textResponse}"`);
        }

        throw new Error("No image was generated. The model may have returned an empty response.");

    } catch (error) {
        console.error("Error editing image with Gemini API:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate image: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the image.");
    }
};
