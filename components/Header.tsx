import React from 'react';
import { Zap, Key } from 'lucide-react';

const Header: React.FC = () => {
  const handleSelectKey = async () => {
    if ((window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
      window.location.reload(); // Reload to pick up the new key in env
    } else {
      alert("AI Studio environment not detected.");
    }
  };

  return (
    <header className="bg-slate-900/50 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img 
            src="https://img5.pic.in.th/file/secure-sv1/-668e94e3b2fda05e3.png" 
            alt="Freeman Studio Logo" 
            className="w-12 h-12 rounded-lg shadow-lg shadow-purple-900/20 object-cover border border-slate-700/50"
          />
          <div>
            <h1 className="text-xl font-bold leading-none bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 font-eng">
              FREEMAN STUDIO <span className="text-blue-500">PRO</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-light tracking-widest uppercase mt-0.5">
              AI Production Lab
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
           <button 
            onClick={handleSelectKey}
            className="hidden md:flex items-center text-xs font-medium text-slate-400 hover:text-white transition-colors bg-slate-800/50 hover:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700"
          >
            <Key className="w-3 h-3 mr-2" />
            Billing Key (Required for Veo)
          </button>
          
          <div className="flex items-center text-xs font-bold text-slate-300 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700 shadow-inner">
            <Zap className="w-3 h-3 mr-2 text-yellow-400 fill-yellow-400" />
            <span>Gemini 3.0</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;