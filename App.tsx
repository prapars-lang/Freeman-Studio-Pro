import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import InputForm from './components/InputForm';
import OutputDisplay from './components/OutputDisplay';
import { generateProjectPlan } from './services/geminiService';
import { ProjectRequest, ProjectPlan } from './types';
import { AlertCircle, Layers, Coffee, X } from 'lucide-react';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<ProjectPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSupport, setShowSupport] = useState(false);

  useEffect(() => {
    // Show popup on initial load with a slight delay for effect
    const timer = setTimeout(() => {
      setShowSupport(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleGenerate = async (request: ProjectRequest) => {
    setLoading(true);
    setError(null);
    setPlan(null);

    try {
      const generatedPlan = await generateProjectPlan(request);
      setPlan(generatedPlan);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-100 relative">
      {/* Support Popup */}
      {showSupport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full relative shadow-2xl shadow-orange-900/20 transform scale-100 animate-in zoom-in-95 duration-300">
                <button 
                    onClick={() => setShowSupport(false)} 
                    className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
                <div className="flex flex-col items-center text-center space-y-4 pt-2">
                    <div className="w-16 h-16 bg-gradient-to-br from-orange-500/20 to-amber-500/20 rounded-full flex items-center justify-center border border-orange-500/30">
                        <Coffee className="w-8 h-8 text-orange-400" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white font-eng">Support Developer</h3>
                        <p className="text-slate-300 text-sm mt-2">
                            สนับสนุนค่ากาแฟให้นักพัฒนา ☕️
                        </p>
                        <p className="text-slate-400 text-xs mt-1">
                            เพื่อเป็นกำลังใจในการพัฒนาฟีเจอร์ใหม่ๆ
                        </p>
                    </div>
                    <a 
                        href="https://tmn.app.link/Tfddejj3u0b" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="w-full py-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-orange-900/40 flex items-center justify-center gap-2 text-sm"
                    >
                        <Coffee className="w-4 h-4" />
                        Support via TrueMoney
                    </a>
                </div>
            </div>
        </div>
      )}

      {/* Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-900/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-900/10 rounded-full blur-3xl"></div>
      </div>

      <Header />

      <main className="flex-grow container mx-auto px-4 py-8 md:py-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="sticky top-24 space-y-6">
              <InputForm isLoading={loading} onSubmit={handleGenerate} />
              
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
                <h3 className="text-slate-200 font-bold text-sm mb-2 font-eng">Lab Status</h3>
                <div className="space-y-2 text-xs text-slate-500">
                    <div className="flex justify-between">
                        <span>System</span>
                        <span className="text-green-500">Online</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Gemini Model</span>
                        <span className="text-blue-400">Pro 1.5</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Veo Video</span>
                        <span className="text-purple-400">Ready</span>
                    </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Output */}
          <div className="lg:col-span-8 xl:col-span-9">
            {error && (
              <div className="mb-6 bg-red-900/20 border border-red-900/50 rounded-xl p-4 flex items-start text-red-400">
                <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-sm">Generation Failed</h3>
                  <p className="text-sm mt-1">{error}</p>
                </div>
              </div>
            )}

            {plan ? (
              <OutputDisplay plan={plan} onUpdatePlan={setPlan} />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 min-h-[500px] border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
                {!loading && (
                    <>
                        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-black/20">
                            <Layers className="w-10 h-10 text-slate-500" />
                        </div>
                        <p className="text-xl font-bold text-slate-400 font-eng">Production Lab Empty</p>
                        <p className="text-sm mt-2">Configure the project settings on the left to begin.</p>
                    </>
                )}
                {loading && (
                    <div className="text-center">
                        <div className="relative w-20 h-20 mx-auto mb-6">
                            <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
                        </div>
                        <p className="text-blue-400 font-bold font-eng text-lg animate-pulse">Initializing Project...</p>
                        <p className="text-slate-500 text-sm mt-2">Composing Lyrics & Designing Storyboard</p>
                    </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-slate-950 border-t border-slate-900 py-8 mt-auto relative z-10">
        <div className="container mx-auto px-4 text-center text-slate-600 text-xs flex flex-col items-center gap-3">
          <p>© {new Date().getFullYear()} Freeman Studio Pro. Powered by Google Gemini & Veo.</p>
          <a 
            href="https://tmn.app.link/Tfddejj3u0b" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 rounded-full border border-slate-800 transition-colors text-orange-400 hover:text-orange-300"
          >
             <Coffee className="w-3 h-3" />
             <span>Support Coffee (ค่ากาแฟ)</span>
          </a>
        </div>
      </footer>
    </div>
  );
};

export default App;