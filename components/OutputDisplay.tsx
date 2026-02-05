import React, { useState } from 'react';
import { Play, FileAudio, Image as ImageIcon, Video, Download, Copy, Share2, Check, Loader2, Music4, UserCircle2, Sparkles, MessageSquareQuote } from 'lucide-react';
import { ProjectPlan, Scene, LyricSection } from '../types';
import { generateSceneImage, generateSceneVideo, generateTTS } from '../services/geminiService';
import { ART_STYLES } from '../constants';
import JSZip from 'jszip';

interface OutputDisplayProps {
  plan: ProjectPlan;
  onUpdatePlan: (newPlan: ProjectPlan) => void;
}

const OutputDisplay: React.FC<OutputDisplayProps> = ({ plan, onUpdatePlan }) => {
  const [activeTab, setActiveTab] = useState<'production' | 'script' | 'storyboard' | 'marketing'>('production');
  const [selectedArtStyle, setSelectedArtStyle] = useState(ART_STYLES[0].id);

  // --- Handlers ---

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleGenerateTTS = async (section: LyricSection) => {
    const updatedLyrics = plan.lyrics.map(l => l.id === section.id ? { ...l, isLoadingAudio: true } : l);
    onUpdatePlan({ ...plan, lyrics: updatedLyrics });

    try {
      const url = await generateTTS(section.text, 'th'); 
      const finishedLyrics = plan.lyrics.map(l => l.id === section.id ? { ...l, isLoadingAudio: false, audioUrl: url } : l);
      onUpdatePlan({ ...plan, lyrics: finishedLyrics });
    } catch (e) {
      console.error(e);
      const errorLyrics = plan.lyrics.map(l => l.id === section.id ? { ...l, isLoadingAudio: false } : l);
      onUpdatePlan({ ...plan, lyrics: errorLyrics });
    }
  };

  const handleGenerateImage = async (scene: Scene) => {
    const updatedScenes = plan.storyboard.map(s => s.number === scene.number ? { ...s, isGeneratingImage: true } : s);
    onUpdatePlan({ ...plan, storyboard: updatedScenes });

    try {
      const b64 = await generateSceneImage(scene.visualPrompt, selectedArtStyle);
      const finishedScenes = plan.storyboard.map(s => s.number === scene.number ? { ...s, isGeneratingImage: false, imageUrl: b64 } : s);
      onUpdatePlan({ ...plan, storyboard: finishedScenes });
    } catch (e) {
      console.error(e);
      const errorScenes = plan.storyboard.map(s => s.number === scene.number ? { ...s, isGeneratingImage: false } : s);
      onUpdatePlan({ ...plan, storyboard: errorScenes });
      alert("Image Generation Failed. Check quota.");
    }
  };

  const handleGenerateVideo = async (scene: Scene) => {
    if (!scene.imageUrl) return;
    const updatedScenes = plan.storyboard.map(s => s.number === scene.number ? { ...s, isGeneratingVideo: true } : s);
    onUpdatePlan({ ...plan, storyboard: updatedScenes });

    try {
      // Use specific video prompt if available (Viral mode), otherwise generic
      const prompt = scene.videoPrompt || scene.visualPrompt;
      const videoUrl = await generateSceneVideo(scene.imageUrl, prompt);
      const finishedScenes = plan.storyboard.map(s => s.number === scene.number ? { ...s, isGeneratingVideo: false, videoUrl: videoUrl } : s);
      onUpdatePlan({ ...plan, storyboard: finishedScenes });
    } catch (e: any) {
      console.error(e);
      const errorScenes = plan.storyboard.map(s => s.number === scene.number ? { ...s, isGeneratingVideo: false } : s);
      onUpdatePlan({ ...plan, storyboard: errorScenes });
      
      if (e.message === "BILLING_REQUIRED") {
        alert("Veo requires a paid API key. Please select one in the Header.");
      } else {
        alert("Video Generation Failed. Please try again later.");
      }
    }
  };

  const handleExport = async () => {
    const zip = new JSZip();
    
    // 1. Project Details
    zip.file("project_plan.json", JSON.stringify(plan, null, 2));
    
    // 2. Script
    const scriptLabel = plan.type === 'MUSIC_VIDEO' ? 'lyrics' : 'script';
    const scriptText = plan.lyrics.map(l => `[${l.section}]\n${l.text}`).join('\n\n');
    zip.file(`${scriptLabel}.txt`, scriptText);

    // 3. Media
    const mediaFolder = zip.folder("media");
    
    // Add images and audios
    let promises: Promise<void>[] = [];

    // Audio
    plan.lyrics.forEach(l => {
        if(l.audioUrl) {
           promises.push(
               fetch(l.audioUrl).then(r => r.blob()).then(blob => {
                   mediaFolder?.file(`audio_${l.section.replace(/\s+/g, '_')}.wav`, blob);
               })
           )
        }
    })

    // Scene Images
    plan.storyboard.forEach(s => {
        if (s.imageUrl) {
            const data = s.imageUrl.split(',')[1];
            mediaFolder?.file(`scene_${s.number}.png`, data, {base64: true});
        }
    })

    await Promise.all(promises);

    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.production.title.replace(/\s+/g, '_')}_Kit.zip`;
    a.click();
  };

  // --- Render Components ---

  return (
    <div className="bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 overflow-hidden flex flex-col min-h-[600px]">
      {/* Top Bar */}
      <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
         <div>
            <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white font-eng">{plan.production.title}</h2>
                {plan.type === 'VIRAL_OBJECT' && (
                    <span className="px-2 py-0.5 text-[10px] bg-pink-900/50 text-pink-400 border border-pink-800 rounded-full font-bold">VIRAL MODE</span>
                )}
            </div>
            <p className="text-xs text-slate-500 font-mono mt-1">
                {plan.type === 'MUSIC_VIDEO' ? `BPM: ${plan.production.tempo} • Key: ${plan.production.key}` : `Tone: ${plan.production.vocalTone}`}
            </p>
         </div>
         <button onClick={handleExport} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm transition-colors border border-slate-700">
            <Download className="w-4 h-4" />
            <span>Export Kit</span>
         </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/50">
        {['production', 'script', 'storyboard', 'marketing'].map((tab) => (
            <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`flex-1 py-3 text-sm font-medium uppercase tracking-wider transition-colors border-b-2 ${
                    activeTab === tab 
                    ? 'border-blue-500 text-blue-400 bg-slate-800/30' 
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
            >
                {tab === 'script' && plan.type === 'MUSIC_VIDEO' ? 'LYRICS' : tab}
            </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="p-6 flex-grow overflow-y-auto custom-scrollbar">
        
        {/* TAB: PRODUCTION */}
        {activeTab === 'production' && (
            <div className="space-y-6">
                
                {/* Character Profile for Viral Mode */}
                {plan.type === 'VIRAL_OBJECT' && plan.character && (
                    <div className="bg-gradient-to-br from-pink-900/20 to-slate-900 border border-pink-900/30 p-5 rounded-xl">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-pink-600 rounded-full text-white"><UserCircle2 className="w-6 h-6" /></div>
                            <h3 className="text-lg font-bold text-white">Character Profile: {plan.character.name}</h3>
                        </div>
                        <div className="grid md:grid-cols-3 gap-4 text-sm">
                            <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                                <span className="block text-xs font-bold text-slate-500 uppercase mb-1">Personality</span>
                                <span className="text-pink-200">{plan.character.personality}</span>
                            </div>
                            <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                                <span className="block text-xs font-bold text-slate-500 uppercase mb-1">Voice Tone</span>
                                <span className="text-pink-200">{plan.character.voiceTone}</span>
                            </div>
                            <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                                <span className="block text-xs font-bold text-slate-500 uppercase mb-1">Default Mood</span>
                                <span className="text-pink-200">{plan.character.mood}</span>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                        <h3 className="text-sm font-bold text-slate-400 uppercase mb-4">Audio Production</h3>
                        <p className="text-slate-200 mb-2"><span className="text-slate-500">Instruments:</span> {plan.production.instruments}</p>
                        <p className="text-slate-200"><span className="text-slate-500">Vocal Tone:</span> {plan.production.vocalTone}</p>
                        {plan.type === 'MUSIC_VIDEO' && (
                             <p className="text-slate-200 mt-2"><span className="text-slate-500">Tempo:</span> {plan.production.tempo}</p>
                        )}
                    </div>
                    <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 relative">
                        <h3 className="text-sm font-bold text-slate-400 uppercase mb-4 flex items-center gap-2">
                             Suno AI Prompt <span className="text-[10px] bg-slate-800 px-2 rounded text-slate-500">OPTIMIZED</span>
                        </h3>
                        <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-slate-300 text-sm font-mono min-h-[80px]">
                            {plan.production.sunoPrompt}
                        </div>
                        <button 
                            onClick={() => handleCopy(plan.production.sunoPrompt)}
                            className="absolute bottom-5 right-5 p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                        >
                            <Copy className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* TAB: SCRIPT / LYRICS */}
        {activeTab === 'script' && (
            <div className="space-y-4 max-w-3xl mx-auto">
                {plan.lyrics.map((section) => (
                    <div key={section.id} className={`bg-slate-950 border rounded-xl p-5 transition-colors ${plan.type === 'VIRAL_OBJECT' ? 'border-pink-900/30 hover:border-pink-700/50' : 'border-slate-800 hover:border-slate-700'}`}>
                        <div className="flex justify-between items-start mb-3">
                            <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${plan.type === 'VIRAL_OBJECT' ? 'bg-pink-950 text-pink-400' : 'bg-slate-800 text-blue-400'}`}>
                                {section.section}
                            </span>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => handleGenerateTTS(section)}
                                    disabled={section.isLoadingAudio}
                                    className="text-slate-500 hover:text-white transition-colors"
                                    title="Preview Voice"
                                >
                                    {section.isLoadingAudio ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileAudio className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>
                        <p className="text-slate-200 whitespace-pre-line leading-relaxed font-lg">{section.text}</p>
                        {section.audioUrl && (
                            <div className="mt-4 pt-4 border-t border-slate-900">
                                <audio controls src={section.audioUrl} className="w-full h-8 opacity-70 hover:opacity-100 transition-opacity" />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        )}

        {/* TAB: STORYBOARD */}
        {activeTab === 'storyboard' && (
            <div className="space-y-6">
                 {/* Style Selector */}
                 <div className="flex items-center gap-3 mb-4 bg-slate-800/50 p-2 rounded-lg w-fit">
                    <span className="text-xs text-slate-400 uppercase font-bold px-2">Visual Style:</span>
                    <select 
                        value={selectedArtStyle}
                        onChange={(e) => setSelectedArtStyle(e.target.value)}
                        className="bg-slate-900 border-none text-sm text-white focus:ring-0 rounded cursor-pointer"
                    >
                        {ART_STYLES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                 </div>

                 <div className="grid gap-8">
                     {plan.storyboard.map((scene, index) => (
                         <div key={scene.number} className="grid md:grid-cols-12 gap-6 bg-slate-950/50 rounded-xl p-4 border border-slate-800/50">
                             {/* Text Info */}
                             <div className="md:col-span-5 space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${plan.type === 'VIRAL_OBJECT' ? 'bg-pink-700' : 'bg-slate-800'}`}>
                                        {scene.number}
                                    </div>
                                    <h4 className="font-bold text-slate-300">{plan.type === 'VIRAL_OBJECT' ? 'Action / Visual' : 'Scene Description'}</h4>
                                </div>
                                <p className="text-sm text-slate-400 leading-relaxed">{scene.description}</p>
                                
                                {/* Script Dialogue Display for Viral Object Mode */}
                                {plan.type === 'VIRAL_OBJECT' && plan.lyrics[index] && (
                                     <div className="bg-pink-950/20 p-3 rounded border border-pink-900/30 mt-3">
                                        <div className="flex items-center gap-2 mb-1">
                                            <MessageSquareQuote className="w-3 h-3 text-pink-400" />
                                            <p className="text-[10px] text-pink-400 uppercase font-bold">Dialogue ({plan.lyrics[index].section})</p>
                                        </div>
                                        <p className="text-sm text-pink-100 font-medium italic">"{plan.lyrics[index].text}"</p>
                                     </div>
                                )}

                                <div className="bg-slate-900 p-3 rounded border border-slate-800 mt-2">
                                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Visual Prompt</p>
                                    <p className="text-xs text-slate-300 font-mono line-clamp-3">{scene.visualPrompt}</p>
                                </div>
                                {scene.videoPrompt && (
                                     <div className="bg-slate-900 p-3 rounded border border-slate-800 mt-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Sparkles className="w-3 h-3 text-pink-500" />
                                            <p className="text-[10px] text-slate-500 uppercase font-bold">Video Prompt</p>
                                        </div>
                                        <p className="text-xs text-pink-300 font-mono line-clamp-3">{scene.videoPrompt}</p>
                                    </div>
                                )}
                             </div>

                             {/* Media Gen Area */}
                             <div className="md:col-span-7 flex flex-col gap-4">
                                {scene.imageUrl ? (
                                    <div className={`relative ${plan.type === 'VIRAL_OBJECT' ? 'aspect-[9/16] max-w-xs mx-auto' : 'aspect-video'} bg-black rounded-lg overflow-hidden border border-slate-700 group`}>
                                        {scene.videoUrl ? (
                                             <video src={scene.videoUrl} controls loop autoPlay muted className="w-full h-full object-cover" />
                                        ) : (
                                            <img src={scene.imageUrl} alt={`Scene ${scene.number}`} className="w-full h-full object-cover" />
                                        )}
                                        
                                        {/* Overlay Controls */}
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                                            {/* If we have image but no video */}
                                            {!scene.videoUrl && (
                                                <button 
                                                    onClick={() => handleGenerateVideo(scene)}
                                                    disabled={scene.isGeneratingVideo}
                                                    className="flex flex-col items-center text-white hover:text-purple-400 transition-colors"
                                                >
                                                    {scene.isGeneratingVideo ? (
                                                        <Loader2 className="w-8 h-8 animate-spin mb-2" />
                                                    ) : (
                                                        <Video className="w-8 h-8 mb-2" />
                                                    )}
                                                    <span className="text-xs font-bold uppercase">{scene.isGeneratingVideo ? 'Animating...' : 'Animate (Veo)'}</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className={`${plan.type === 'VIRAL_OBJECT' ? 'aspect-[9/16] max-w-xs mx-auto w-full' : 'aspect-video'} bg-slate-900 rounded-lg border-2 border-dashed border-slate-800 flex flex-col items-center justify-center text-slate-600`}>
                                        {scene.isGeneratingImage ? (
                                            <div className="text-center">
                                                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-500" />
                                                <span className="text-xs">Rendering Scene...</span>
                                            </div>
                                        ) : (
                                            <button 
                                                onClick={() => handleGenerateImage(scene)}
                                                className="flex flex-col items-center hover:text-blue-500 transition-colors"
                                            >
                                                <ImageIcon className="w-8 h-8 mb-2" />
                                                <span className="text-xs font-bold uppercase">Generate Image</span>
                                            </button>
                                        )}
                                    </div>
                                )}
                             </div>
                         </div>
                     ))}
                 </div>
            </div>
        )}

        {/* TAB: MARKETING */}
        {activeTab === 'marketing' && (
            <div className="space-y-6 max-w-2xl mx-auto">
                 <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Video Title</label>
                    <div className="flex gap-2">
                        <input readOnly value={plan.marketing.youtubeTitle} className="flex-1 bg-slate-900 border border-slate-800 rounded px-3 py-2 text-white" />
                        <button onClick={() => handleCopy(plan.marketing.youtubeTitle)} className="p-2 bg-slate-800 hover:bg-slate-700 text-white rounded"><Copy className="w-4 h-4" /></button>
                    </div>
                 </div>

                 <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Description</label>
                    <textarea readOnly value={plan.marketing.description} rows={4} className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-white" />
                 </div>

                 <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Tags / Hashtags</label>
                    <div className="flex flex-wrap gap-2">
                        {plan.marketing.tags.map(tag => (
                            <span key={tag} className="px-3 py-1 bg-blue-900/30 text-blue-400 rounded-full text-sm border border-blue-900/50">{tag.startsWith('#') ? tag : `#${tag}`}</span>
                        ))}
                    </div>
                 </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default OutputDisplay;