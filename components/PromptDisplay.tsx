import React from 'react';
import { SYSTEM_PROMPT } from '../constants';
import { Copy, Check } from 'lucide-react';

const PromptDisplay: React.FC = () => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(SYSTEM_PROMPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto h-screen flex flex-col">
      <div className="flex justify-between items-end mb-6">
        <div>
            <h1 className="text-3xl font-bold text-slate-900">System Prompt</h1>
            <p className="text-slate-500 mt-2">The exact instructions currently guiding the AI model.</p>
        </div>
        <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors shadow-sm"
        >
            {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
            {copied ? 'Copied' : 'Copy Prompt'}
        </button>
      </div>
      
      <div className="flex-1 overflow-hidden bg-slate-900 rounded-xl shadow-lg border border-slate-700 flex flex-col">
        <div className="flex items-center gap-2 px-4 py-3 bg-slate-800 border-b border-slate-700">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="ml-2 text-xs font-mono text-slate-400">system_instruction.md</span>
        </div>
        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
            <pre className="font-mono text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                {SYSTEM_PROMPT}
            </pre>
        </div>
      </div>
    </div>
  );
};

export default PromptDisplay;