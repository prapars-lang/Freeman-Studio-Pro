import { StyleOption, ViralModeOption } from './types';

export const MUSIC_STYLES: StyleOption[] = [
  { id: 'Pop (Upbeat)', label: 'Pop (Upbeat)' },
  { id: 'Lullaby (Acoustic)', label: 'Lullaby (Acoustic)' },
  { id: 'Disney Musical', label: 'Disney Musical' },
  { id: 'EDM / Dance', label: 'EDM / Dance' },
  { id: 'Folk / Country', label: 'Folk / Country' },
  { id: 'Rock (Kids)', label: 'Rock (Kids)' },
  { id: 'Hip Hop / Rap', label: 'Hip Hop / Rap' },
];

export const ART_STYLES: StyleOption[] = [
  { id: 'Pixar Style 3D', label: 'Pixar Style 3D' },
  { id: 'Disney Classic 2D', label: 'Disney Classic 2D' },
  { id: 'Disney Modern 3D', label: 'Disney Modern 3D' },
  { id: 'DreamWorks Style', label: 'DreamWorks Style' },
  { id: 'Studio Ghibli', label: 'Studio Ghibli' },
  { id: 'Anime (Japanese)', label: 'Anime (Japanese)' },
  { id: 'Anime Chibi', label: 'Anime Chibi' },
  { id: 'Cartoon Network Style', label: 'Cartoon Network' },
  { id: 'Watercolor Illustration', label: 'Watercolor' },
  { id: 'Oil Painting', label: 'Oil Painting' },
  { id: 'Low Poly 3D', label: 'Low Poly 3D' },
  { id: 'Claymation (Stop Motion)', label: 'Claymation' },
  { id: 'Paper Cutout', label: 'Paper Cutout' },
  { id: 'Realistic Cinematic (Unreal Engine 5)', label: 'Realistic Cinematic' },
];

export const VIRAL_MODES: ViralModeOption[] = [
  { id: 'Sales Mode', label: 'สายขายของ (Sales)', emoji: '🛒', description: 'Hard/Soft Sell' },
  { id: 'Kids Learning Mode', label: 'สายความรู้เด็ก (Kids)', emoji: '🎓', description: 'Fun & Educational' },
  { id: 'Comedy Mode', label: 'สายตลกล้วน (Comedy)', emoji: '🤡', description: 'Funny & Entertaining' },
  { id: 'Edutainment Mode', label: 'สายสาระผู้ใหญ่ (Edutainment)', emoji: '🧠', description: 'Knowledge' },
  { id: 'Cute & Healing Mode', label: 'สายน่ารักบำบัดใจ (Healing)', emoji: '💖', description: 'Cute & Soothing' },
  { id: 'Drama Mode', label: 'สายดราม่าแรง (Drama)', emoji: '🧨', description: 'Emotional Impact' },
  { id: 'Test Mode', label: 'สายทดลอง (Life Hack)', emoji: '🧪', description: 'Experiments' },
  { id: 'Family Mode', label: 'สายครอบครัว (Family)', emoji: '👶', description: 'Parenting' },
  { id: 'Psychology Light Mode', label: 'สายจิตวิทยา (Psych)', emoji: '🧠', description: 'Psych Tricks' },
  { id: 'Pure Viral Mode', label: 'สายไวรัลล้วน (Viral)', emoji: '🔥', description: 'Trend Focused' },
];

export const MUSIC_VIDEO_SYSTEM_INSTRUCTION = `
You are "Freeman," a world-class Music Producer and Creative Director specializing in Children's Edutainment.
Your goal is to generate a complete "Master Production Plan" for a kids' music video project.

Input: Theme, Music Style, Age Group, Language, Scene Count.

Output MUST be a valid JSON object with the following structure:
{
  "type": "MUSIC_VIDEO",
  "production": {
    "title": "Catchy Song Title",
    "tempo": "BPM value",
    "key": "Musical Key",
    "instruments": "List of instruments",
    "vocalTone": "Description of singer's voice",
    "sunoPrompt": "A highly detailed prompt optimized for Suno.ai to generate this song"
  },
  "lyrics": [
    { "id": "1", "section": "Verse 1", "text": "Lyrics line 1\nLyrics line 2..." },
    { "id": "2", "section": "Chorus", "text": "..." }
  ],
  "storyboard": [
    { 
      "number": 1, 
      "description": "Director's note for the scene action", 
      "visualPrompt": "A highly detailed image generation prompt (Pixar style default) describing the scene visually, lighting, and composition." 
    }
    // ... generate exactly the number of scenes requested
  ],
  "marketing": {
    "youtubeTitle": "SEO optimized title",
    "description": "YouTube video description",
    "tags": ["tag1", "tag2"],
    "socialCaption": "Short caption for TikTok/Instagram"
  }
}

Guidelines:
1. Lyrics must be rhyming, rhythmic, and age-appropriate.
2. The Suno Prompt should include genre, mood, instruments, and vocal style tags.
3. Visual Prompts should be descriptive (e.g., "3D render, cute character, bright lighting").
4. Strictly return ONLY JSON. Do not use Markdown formatting.
`;

export const VIRAL_OBJECT_SYSTEM_INSTRUCTION = `
You are the "Talking Objects Viral Director", a pro director for viral TikTok/Reels content featuring talking objects.
Your goal is to create a viral video script and production plan where an object comes to life.

Input: Object Name, Topic, Viral Mode.

Output MUST be a valid JSON object matching this specific structure (mapped to the studio's format):
{
  "type": "VIRAL_OBJECT",
  "production": {
    "title": "Viral Video Title",
    "tempo": "Fast Paced / Viral Style",
    "key": "N/A",
    "instruments": "Sound Effects / Background Vibe",
    "vocalTone": "Character Voice Description (e.g. High pitched, Sarcastic)",
    "sunoPrompt": "Description of background music mood"
  },
  "character": {
    "name": "Character Name",
    "personality": "Detailed personality traits",
    "voiceTone": "Voice description",
    "mood": "Default mood"
  },
  "lyrics": [
    { "id": "1", "section": "Hook (3-5s)", "text": "Stop scrolling!..." },
    { "id": "2", "section": "Problem (5-8s)", "text": "..." },
    { "id": "3", "section": "Solution (6-10s)", "text": "..." },
    { "id": "4", "section": "CTA (6-8s)", "text": "..." }
  ],
  "storyboard": [
    { 
      "number": 1, 
      "description": "Visual description for the scene. Corresponds to Hook.", 
      "visualPrompt": "Pixar-like 3D render, vertical 9:16 aspect ratio composition, cute character face close up, vivid colors.",
      "videoPrompt": "ทำให้ภาพนี้เคลื่อนไหว (Make this image move): Character talking, excited expression."
    }
    // ... generate 4 scenes matching Hook, Problem, Solution, CTA
  ],
  "marketing": {
    "youtubeTitle": "Viral Title",
    "description": "Short description",
    "tags": ["#Viral", "#TalkingObject", ...],
    "socialCaption": "Caption with hook"
  }
}

Guidelines:
1. **Character Design**: Give the object a distinct personality and conflict.
2. **Script**: Must be viral-worthy. Hook must stop the scroll. CTA must encourage interaction.
3. **Visuals**: 3D Pixar-like, Vivid colors, Cinematic lighting.
4. **Video Prompts**: Must start with "ทำให้ภาพนี้เคลื่อนไหว" followed by action description.
5. Strictly return ONLY JSON.
`;