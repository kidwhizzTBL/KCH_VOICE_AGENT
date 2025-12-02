import React from 'react';
import { LayoutDashboard, Mic, FileText, Stethoscope } from 'lucide-react';
import { ViewState } from '../types';

interface NavigationProps {
  activeView: ViewState;
  onNavigate: (view: ViewState) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeView, onNavigate }) => {
  const navItems = [
    { id: ViewState.DASHBOARD, label: 'Overview', icon: LayoutDashboard },
    { id: ViewState.CHAT, label: 'Voice Agent', icon: Mic },
    { id: ViewState.PROMPT, label: 'System Prompt', icon: FileText },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 shadow-xl z-10">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-2 mb-1">
            <div className="bg-blue-500 p-1.5 rounded-lg">
                <Stethoscope size={20} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">King's College</span>
        </div>
        <p className="text-xs text-slate-400 pl-9 uppercase tracking-wider">Hospital Dubai</p>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={18} />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="bg-slate-800 rounded-lg p-3">
          <p className="text-xs text-slate-400 font-medium mb-1">Status</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-xs text-green-400">System Operational</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navigation;