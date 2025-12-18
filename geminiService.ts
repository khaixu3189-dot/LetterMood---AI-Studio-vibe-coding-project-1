
import { GoogleGenAI } from "@google/genai";

export interface PaperOptions {
  texture: string;
  tone: string;
  border: string;
  whitespace: string;
  illustrationStyle: string;
  prompt: string;
  referenceImages?: string[];
}

export class GeminiService {
  async generatePaperVariants(options: PaperOptions): Promise<string[]> {
    // Correct initialization: always use named parameter for apiKey and create instance before use
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const fullPrompt = `Aesthetic paper background for a digital letter. 
      Texture: ${options.texture}. 
      Tone: ${options.tone}. 
      Border: ${options.border}. 
      Whitespace: ${options.whitespace}. 
      Style: ${options.illustrationStyle}. 
      Theme: ${options.prompt}. 
      Requirement: High-quality, subtle textures, empty space in the center for handwriting. No text or UI elements.`;

    try {
      const parts: any[] = [{ text: fullPrompt }];
      
      if (options.referenceImages && options.referenceImages.length > 0) {
        options.referenceImages.forEach((img) => {
          parts.push({
            inlineData: {
              mimeType: 'image/png',
              data: img.split(',')[1]
            }
          });
        });
      }

      // Generate 4 requests for variants sequentially for the MVP
      const variantPromises = Array(4).fill(null).map(async (_, i) => {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts },
          config: {
            imageConfig: {
              aspectRatio: "3:4"
            }
          }
        });

        // Safely iterate through parts to find the image as per guidelines
        const candidate = response.candidates?.[0];
        if (candidate?.content?.parts) {
          for (const part of candidate.content.parts) {
            if (part.inlineData) {
              return `data:image/png;base64,${part.inlineData.data}`;
            }
          }
        }
        throw new Error("Failed to generate variant " + i);
      });

      return await Promise.all(variantPromises);
    } catch (error) {
      console.error("AI Generation failed, using deterministic fallbacks:", error);
      const hash = this.stringToHash(fullPrompt);
      return [
        `https://picsum.photos/seed/${hash + 1}/600/800`,
        `https://picsum.photos/seed/${hash + 2}/600/800`,
        `https://picsum.photos/seed/${hash + 3}/600/800`,
        `https://picsum.photos/seed/${hash + 4}/600/800`,
      ];
    }
  }

  private stringToHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  async generatePaperBackground(prompt: string, referenceImages?: string[]): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const parts: any[] = [{ text: `Generate a high-quality, aesthetic paper background for a digital letter or diary. Style: ${prompt}. The background should have subtle textures, be high resolution, and have enough empty space in the center for handwriting. No text or logos in the image.` }];
      
      if (referenceImages && referenceImages.length > 0) {
        referenceImages.forEach((img) => {
          parts.push({
            inlineData: {
              mimeType: 'image/png',
              data: img.split(',')[1]
            }
          });
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: "3:4"
          }
        }
      });

      const candidate = response.candidates?.[0];
      if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
          }
        }
      }

      throw new Error("No image generated");
    } catch (error) {
      console.error("AI Generation failed:", error);
      return "https://picsum.photos/seed/paper/800/1200";
    }
  }

  async refineSpeechTranscription(rawText: string, language: 'zh' | 'en' | 'auto'): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Clean up the following speech-to-text transcription. Correct punctuation, grammar, and sentence structure while preserving the speaker's original "vibe" and voice. Language mode: ${language}. Text: "${rawText}"`,
      });
      // Correct extraction: use the .text property
      return response.text || rawText;
    } catch (error) {
      return rawText;
    }
  }

  async renderHandwritingFallback(text: string, referenceSamples: string[] = []): Promise<string> {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const fontSize = 32;
    const padding = 10;
    ctx.font = `${fontSize}px "Ma Shan Zheng"`;
    
    const textMetrics = ctx.measureText(text);
    canvas.width = textMetrics.width + padding * 2;
    canvas.height = fontSize + padding * 2;

    ctx.font = `${fontSize}px "Ma Shan Zheng"`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1e293b';

    let x = padding;
    const centerY = canvas.height / 2;

    for (const char of text) {
      ctx.save();
      const rotation = (Math.random() - 0.5) * 0.15;
      const offsetY = (Math.random() - 0.5) * 4;
      const scale = 0.95 + Math.random() * 0.1;

      ctx.translate(x + fontSize / 2, centerY + offsetY);
      ctx.rotate(rotation);
      ctx.scale(scale, scale);
      
      ctx.fillText(char, -fontSize / 2, 0);
      ctx.restore();

      x += ctx.measureText(char).width + 1;
    }

    return canvas.toDataURL('image/png');
  }
}

export const aiService = new GeminiService();
