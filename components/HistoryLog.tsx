
import React from 'react';
import { ClassificationResult, EWasteCategory } from '../types';
import { Battery, Trash2, Cpu, HardDrive } from 'lucide-react';

interface HistoryLogProps {
  history: ClassificationResult[];
}

const CategoryIcon = ({ category }: { category: EWasteCategory }) => {
  switch (category) {
    case EWasteCategory.BATTERY: return <Battery className="w-5 h-5 text-yellow-500" />;
    case EWasteCategory.METAL: return <Cpu className="w-5 h-5 text-blue-500" />;
    case EWasteCategory.PLASTIC: return <HardDrive className="w-5 h-5 text-purple-500" />;
    default: return <Trash2 className="w-5 h-5 text-zinc-500" />;
  }
};

const HistoryLog: React.FC<HistoryLogProps> = ({ history }) => {
  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden h-[400px] flex flex-col">
      <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
        <h3 className="font-semibold text-zinc-200">Processing History</h3>
        <span className="text-xs text-zinc-500">{history.length} items logged</span>
      </div>
      <div className="overflow-y-auto flex-1 p-2 space-y-2">
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-600 gap-2">
            <Trash2 className="w-8 h-8 opacity-20" />
            <p className="text-sm">No items identified yet</p>
          </div>
        ) : (
          history.map((item, idx) => (
            <div 
              key={item.timestamp + idx} 
              className="p-3 bg-zinc-800/40 rounded-xl border border-zinc-700/30 flex items-center gap-4 animate-in fade-in slide-in-from-right duration-300"
            >
              <div className="w-10 h-10 rounded-lg bg-zinc-900 flex items-center justify-center shrink-0 border border-zinc-800">
                <CategoryIcon category={item.category} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between items-start">
                  <h4 className="font-medium text-sm text-zinc-100 truncate">{item.detectedObject}</h4>
                  <span className="text-[10px] text-zinc-500 whitespace-nowrap">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                    item.category === EWasteCategory.METAL ? 'bg-blue-500/10 text-blue-400' :
                    item.category === EWasteCategory.PLASTIC ? 'bg-purple-500/10 text-purple-400' :
                    item.category === EWasteCategory.BATTERY ? 'bg-yellow-500/10 text-yellow-400' :
                    'bg-zinc-500/10 text-zinc-400'
                  }`}>
                    {item.category}
                  </span>
                  <span className="text-[10px] text-zinc-500">{(item.confidence * 100).toFixed(0)}% accuracy</span>
                </div>
              </div>
            </div>
          )).reverse()
        )}
      </div>
    </div>
  );
};

export default HistoryLog;
