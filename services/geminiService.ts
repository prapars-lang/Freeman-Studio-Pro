import { GoogleGenAI, Modality } from "@google/genai";
import { MUSIC_VIDEO_SYSTEM_INSTRUCTION, VIRAL_OBJECT_SYSTEM_INSTRUCTION, VIRAL_MODES } from "../constants";
import { ProjectRequest, ProjectPlan } from "../types";

// Helper to get fresh instance (handling dynamic keys)
const getAI = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateViralTopic = async (objectName: string, modeId: string): Promise<string> => {
  const ai = getAI();
  const selectedMode = VIRAL_MODES.find(m => m.id === modeId);
  const modeContext = selectedMode ? `${selectedMode.label} (${selectedMode.description})` : modeId;

  const prompt = `
    You are a creative viral content director.
    Task: Write ONE short, catchy, and high-impact video hook (Topic) for a "Talking Object" video.
    
    Object: ${objectName}
    Content Mode: ${modeContext}
    
    Requirements:
    1. Must be short (under 10 words).
    2. Must fit the selected Content Mode perfectly.
    3. If Thai language is expected, return in Thai.
    4. Return ONLY the text, no quotes or explanations.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { temperature: 0.9 }
  });

  return response.text?.trim() || "";
};

export const generateProjectPlan = async (request: ProjectRequest): Promise<ProjectPlan> => {
  const ai = getAI();
  
  let userPrompt = '';
  let systemInstruction = '';

  if (request.type === 'MUSIC_VIDEO') {
    systemInstruction = MUSIC_VIDEO_SYSTEM_INSTRUCTION;
    userPrompt = `
      Create a Kids Music Video Plan:
      Theme: ${request.theme}
      Music Style: ${request.musicStyle}
      Age Group: ${request.ageGroup}
      Language: ${request.language}
      Scene Count: ${request.sceneCount}
    `;
  } else {
    systemInstruction = VIRAL_OBJECT_SYSTEM_INSTRUCTION;
    userPrompt = `
      Create a Viral Talking Object Video Plan:
      Object Name: ${request.objectName}
      Topic: ${request.topic}
      Viral Mode: ${request.viralMode}
      Scene Count: 4 (Fixed for viral formula)
    `;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json'
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini.");
    
    // Clean potential markdown just in case
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText) as ProjectPlan;
  } catch (error) {
    console.error("Gemini Plan Error:", error);
    throw error;
  }
};

export const generateSceneImage = async (prompt: string, styleId: string): Promise<string> => {
  const ai = getAI();
  const fullPrompt = `${styleId} style. ${prompt}`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: fullPrompt }] },
    config: {
      imageConfig: { aspectRatio: "9:16" } // Optimized for Shorts/Reels/TikTok
    }
  });

  // Find image part
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

export const generateSceneVideo = async (imageBase64: string, prompt: string): Promise<string> => {
  // Check strict billing requirement for Veo
  if ((window as any).aistudio && !(await (window as any).aistudio.hasSelectedApiKey())) {
     throw new Error("BILLING_REQUIRED");
  }

  const ai = getAI();
  const base64Data = imageBase64.split(',')[1]; // Remove data:image/png;base64, prefix

  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt || "Cinematic movement",
    image: {
      imageBytes: base64Data,
      mimeType: 'image/png',
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '9:16' // Matches image generation
    }
  });

  // Poll for completion
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("Video generation failed");

  // Fetch the actual bytes using the key
  const videoRes = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
  const blob = await videoRes.blob();
  return URL.createObjectURL(blob);
};

export const generateTTS = async (text: string, lang: string): Promise<string> => {
  const ai = getAI();
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }, 
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio generated");

  const binaryString = atob(base64Audio);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  const blob = new Blob([bytes], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
};
