import React, { useState } from 'react';
import { Wand2, Disc, Users, Globe, Layers, Package, MessageSquare, Sparkles, Video, Loader2 } from 'lucide-react';
import { MUSIC_STYLES, VIRAL_MODES } from '../constants';
import { ProjectRequest, ProjectType } from '../types';
import { generateViralTopic } from '../services/geminiService';

interface InputFormProps {
  isLoading: boolean;
  onSubmit: (data: ProjectRequest) => void;
}

const InputForm: React.FC<InputFormProps> = ({ isLoading, onSubmit }) => {
  const [projectType, setProjectType] = useState<ProjectType>('MUSIC_VIDEO');

  // Music Video State
  const [theme, setTheme] = useState('');
  const [musicStyle, setMusicStyle] = useState(MUSIC_STYLES[0].id);
  const [ageGroup, setAgeGroup] = useState('Toddler (1-3 yrs)');
  const [language, setLanguage] = useState('Thai & English');
  const [sceneCount, setSceneCount] = useState(5);

  // Viral Object State
  const [objectName, setObjectName] = useState('');
  const [topic, setTopic] = useState('');
  const [viralMode, setViralMode] = useState(VIRAL_MODES[0].id);
  const [isGeneratingHook, setIsGeneratingHook] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (projectType === 'MUSIC_VIDEO' && theme.trim()) {
      onSubmit({ type: 'MUSIC_VIDEO', theme, musicStyle, ageGroup, language, sceneCount });
    } else if (projectType === 'VIRAL_OBJECT' && objectName.trim() && topic.trim()) {
      onSubmit({ type: 'VIRAL_OBJECT', objectName, topic, viralMode, sceneCount: 4 });
    }
  };

  const handleAutoHook = async () => {
    if (!objectName) {
      alert("Please enter an Object Name first.");
      return;
    }
    setIsGeneratingHook(true);
    try {
      const hook = await generateViralTopic(objectName, viralMode);
      setTopic(hook);
    } catch (error) {
      console.error("Hook Gen Error", error);
    } finally {
      setIsGeneratingHook(false);
    }
  };

  return (
    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-2xl relative overflow-hidden group">
      {/* Decorative gradient blob */}
      <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl transition-all duration-700 ${projectType === 'MUSIC_VIDEO' ? 'bg-blue-600/20 group-hover:bg-blue-600/30' : 'bg-pink-600/20 group-hover:bg-pink-600/30'}`}></div>

      <div className="mb-6 relative z-10">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 font-eng">
          <Wand2 className="w-5 h-5 text-blue-500" />
          Project Setup
        </h2>
        <p className="text-slate-400 text-xs mt-1">Select your production module.</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-950 p-1 rounded-xl mb-6 relative z-10 border border-slate-800">
        <button
          type="button"
          onClick={() => setProjectType('MUSIC_VIDEO')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
            projectType === 'MUSIC_VIDEO' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Disc className="w-4 h-4" /> Music Video
        </button>
        <button
          type="button"
          onClick={() => setProjectType('VIRAL_OBJECT')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
            projectType === 'VIRAL_OBJECT' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Sparkles className="w-4 h-4 text-pink-500" /> Viral Object
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
        
        {projectType === 'MUSIC_VIDEO' ? (
          <>
            {/* Theme */}
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-slate-500 tracking-wider">Theme / Concept</label>
              <input
                type="text"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="e.g., Adventure in Space"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            {/* Music Style */}
            <div className="space-y-2">
               <label className="text-xs uppercase font-bold text-slate-500 tracking-wider">Music Style</label>
               <div className="relative">
                 <Disc className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                 <select 
                   className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white appearance-none focus:border-purple-500 focus:outline-none"
                   value={musicStyle}
                   onChange={(e) => setMusicStyle(e.target.value)}
                   disabled={isLoading}
                 >
                   {MUSIC_STYLES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                 </select>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* Age Group */}
                <div className="space-y-2">
                  <label className="text-xs uppercase font-bold text-slate-500 tracking-wider">Target Audience</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                    <select 
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white appearance-none focus:border-blue-500 focus:outline-none"
                      value={ageGroup}
                      onChange={(e) => setAgeGroup(e.target.value)}
                      disabled={isLoading}
                    >
                      <option>Toddler (1-3 yrs)</option>
                      <option>Preschool (3-5 yrs)</option>
                      <option>Early Grade (5-8 yrs)</option>
                    </select>
                  </div>
                </div>

                {/* Language */}
                <div className="space-y-2">
                  <label className="text-xs uppercase font-bold text-slate-500 tracking-wider">Language</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                    <select 
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white appearance-none focus:border-blue-500 focus:outline-none"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      disabled={isLoading}
                    >
                      <option>Thai Only</option>
                      <option>English Only</option>
                      <option>Thai & English</option>
                    </select>
                  </div>
                </div>
            </div>

            {/* Scene Count */}
            <div className="space-y-2">
               <label className="text-xs uppercase font-bold text-slate-500 tracking-wider">Storyboard Scenes</label>
               <div className="flex items-center bg-slate-950 border border-slate-700 rounded-xl p-1">
                 {[3, 5, 8, 10].map((num) => (
                   <button
                     key={num}
                     type="button"
                     onClick={() => setSceneCount(num)}
                     className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                        sceneCount === num ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'
                     }`}
                   >
                     {num}
                   </button>
                 ))}
               </div>
            </div>
          </>
        ) : (
          <>
            {/* Object Name */}
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-slate-500 tracking-wider">Object Name</label>
              <div className="relative">
                <Package className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all"
                  placeholder="e.g., น้องไข่ต้ม, พี่เก้าอี้"
                  value={objectName}
                  onChange={(e) => setObjectName(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            {/* Viral Mode */}
            <div className="space-y-2">
               <label className="text-xs uppercase font-bold text-slate-500 tracking-wider">Content Mode</label>
               <div className="relative">
                 <select 
                   className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white appearance-none focus:border-pink-500 focus:outline-none"
                   value={viralMode}
                   onChange={(e) => setViralMode(e.target.value)}
                   disabled={isLoading}
                 >
                   {VIRAL_MODES.map(s => <option key={s.id} value={s.id}>{s.emoji} {s.label}</option>)}
                 </select>
               </div>
               <p className="text-[10px] text-slate-500">
                 {VIRAL_MODES.find(m => m.id === viralMode)?.description}
               </p>
            </div>

            {/* Topic with Auto Button */}
            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-slate-500 tracking-wider">Topic / Script Hook</label>
              <div className="relative flex gap-2">
                <div className="relative flex-grow">
                    <MessageSquare className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                    <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all"
                    placeholder="e.g., ทำไมต้องตื่นเช้า"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    disabled={isLoading || isGeneratingHook}
                    required
                    />
                </div>
                <button
                    type="button"
                    onClick={handleAutoHook}
                    disabled={isLoading || isGeneratingHook || !objectName}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-pink-400 px-3 rounded-xl flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Auto-generate Hook from Object & Mode"
                >
                    {isGeneratingHook ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <Sparkles className="w-5 h-5" />
                    )}
                </button>
              </div>
            </div>
          </>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading || (projectType === 'MUSIC_VIDEO' ? !theme : (!objectName || !topic))}
          className={`w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wide transition-all ${
            isLoading
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : projectType === 'MUSIC_VIDEO'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg hover:shadow-purple-900/40'
                : 'bg-gradient-to-r from-pink-600 to-rose-600 text-white hover:shadow-lg hover:shadow-rose-900/40'
          } active:scale-[0.98]`}
        >
          {isLoading ? 'Processing...' : projectType === 'MUSIC_VIDEO' ? 'Generate Music Video Plan' : 'Generate Viral Object Plan'}
        </button>
      </form>
    </div>
  );
};

export default InputForm;