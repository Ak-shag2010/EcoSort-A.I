
import React, { useState, useCallback } from 'react';
import { Recycle, ShieldCheck, Zap, Factory, Info, InfoIcon } from 'lucide-react';
import CameraScanner from './components/CameraScanner';
import HistoryLog from './components/HistoryLog';
import StatsDashboard from './components/StatsDashboard';
import { classifyEWaste } from './services/geminiService';
import { ClassificationResult, EWasteCategory } from './types';

const App: React.FC = () => {
  const [history, setHistory] = useState<ClassificationResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState<ClassificationResult | null>(null);

  const handleCapture = useCallback(async (base64: string) => {
    setIsProcessing(true);
    try {
      const result = await classifyEWaste(base64);
      setLastResult(result);
      setHistory(prev => [...prev, result]);
    } catch (error) {
      console.error("Classification failed:", error);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 selection:bg-emerald-500/30">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-default">
            <div className="p-2 bg-emerald-500/10 rounded-xl group-hover:bg-emerald-500/20 transition-colors">
              <Recycle className="w-6 h-6 text-emerald-500 animate-spin-slow" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-400">
              EcoSort AI
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
            <a href="#" className="hover:text-emerald-400 transition-colors">Documentation</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">API</a>
            <button className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full transition-all shadow-lg shadow-emerald-500/20">
              Sign In
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full space-y-8">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Automated E-Waste <span className="text-emerald-500">Classification</span>
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Real-time AI analysis for smarter electronics recycling. Point your camera at circuit boards, batteries, or plastic peripherals to sort them instantly.
          </p>
        </div>

        {/* Primary Scanner Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <CameraScanner onCapture={handleCapture} isProcessing={isProcessing} />
            
            {/* Real-time Result UI */}
            <div className="relative overflow-hidden bg-zinc-900 border border-zinc-800 rounded-2xl p-6 min-h-[160px] flex flex-col justify-center">
              {lastResult ? (
                <div className="animate-in fade-in zoom-in duration-500">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-1">{lastResult.detectedObject}</h2>
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
                          lastResult.category === EWasteCategory.METAL ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                          lastResult.category === EWasteCategory.PLASTIC ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                          lastResult.category === EWasteCategory.BATTERY ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                          'bg-zinc-800 text-zinc-400 border border-zinc-700'
                        }`}>
                          {lastResult.category}
                        </span>
                        <div className="flex items-center gap-1.5 text-zinc-400 text-sm">
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                          {(lastResult.confidence * 100).toFixed(1)}% Confidence
                        </div>
                      </div>
                    </div>
                    <div className="text-zinc-600">
                      <Zap className={`w-8 h-8 ${lastResult.category !== EWasteCategory.UNKNOWN ? 'text-emerald-500' : ''}`} />
                    </div>
                  </div>
                  <p className="text-zinc-400 text-sm italic border-l-2 border-zinc-700 pl-4">
                    "{lastResult.explanation}"
                  </p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-zinc-500 font-medium">No active analysis. Point camera at an item and click scan.</p>
                </div>
              )}
              
              {/* Background Accent */}
              <div className="absolute -right-4 -bottom-4 opacity-5 rotate-12">
                <Factory size={160} />
              </div>
            </div>
          </div>

          {/* Sidebar Insights */}
          <div className="space-y-6">
            <StatsDashboard history={history} />
            <HistoryLog history={history} />
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
          <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 transition-all duration-300">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-4 text-emerald-500">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Automated Segregation</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">Reduces manual sorting effort and eliminates human error in high-volume recycling facilities.</p>
          </div>
          <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 transition-all duration-300">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4 text-blue-500">
              <Zap size={24} />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Real-Time Detection</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">Instant classification of components from smartphone sensors or industrial camera feeds.</p>
          </div>
          <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 transition-all duration-300">
            <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-4 text-purple-500">
              <Info size={24} />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Improved Efficiency</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">Optimizes recycling workflows by providing detailed item breakdown for secondary processing.</p>
          </div>
        </div>
      </main>

      <footer className="border-t border-zinc-800 py-8 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Recycle className="w-5 h-5 text-emerald-500" />
            <span className="font-semibold text-zinc-300">EcoSort AI Systems © 2024</span>
          </div>
          <div className="flex gap-8 text-sm text-zinc-500">
            <a href="#" className="hover:text-emerald-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Contact</a>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default App;
