import React from 'react';
import { HOSPITAL_LOCATIONS } from '../constants';
import { MapPin, Award, Clock, Activity, ShieldCheck, Phone, Mic, ArrowRight } from 'lucide-react';
import { ViewState } from '../types';

interface DashboardProps {
    onNavigate?: (view: ViewState) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-fade-in pb-20">
      {/* Hero Section for Voice Agent */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-800/50 border border-blue-700 text-blue-200 text-xs font-semibold uppercase tracking-wider mb-6">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                Now Live
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Experience the Future of Patient Care
            </h1>
            <p className="text-lg text-blue-100 mb-8 leading-relaxed">
                Talk directly to "King's Virtual Assistant"—our advanced AI voice agent designed to help with appointments, hospital information, and triage.
            </p>
            <button 
                onClick={() => onNavigate?.(ViewState.CHAT)}
                className="group flex items-center gap-3 bg-white text-blue-900 px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
            >
                <Mic className="text-blue-600" />
                Start Voice Conversation
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start gap-4 hover:border-blue-200 transition-colors">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Clock size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">183+ Years</h3>
            <p className="text-sm text-slate-500">British Medical Excellence</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start gap-4 hover:border-blue-200 transition-colors">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">JCI Accredited</h3>
            <p className="text-sm text-slate-500">Gold Standard Healthcare</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-start gap-4 hover:border-blue-200 transition-colors">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
            <Activity size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">24/7 Emergency</h3>
            <p className="text-sm text-slate-500">Trauma & Acute Care</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Locations */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              <MapPin size={20} className="text-blue-600" />
              Our Facilities
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {HOSPITAL_LOCATIONS.map((loc, idx) => (
              <div key={idx} className="p-4 hover:bg-slate-50 transition-colors">
                <h4 className="font-semibold text-slate-800">{loc.name}</h4>
                <p className="text-sm text-slate-500 mt-1">{loc.address}</p>
                <span className="inline-block mt-2 text-xs font-medium px-2 py-1 bg-blue-50 text-blue-700 rounded-full">
                  {loc.type}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Contact & Awards */}
        <div className="space-y-6">
            <div className="bg-slate-900 rounded-xl p-6 text-white shadow-lg">
                <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                    <Phone size={24} />
                    Contact Center
                </h3>
                <div className="space-y-4">
                    <div>
                        <p className="text-slate-400 text-sm">Toll-Free (UAE)</p>
                        <p className="text-2xl font-bold tracking-wider">800 7777</p>
                    </div>
                    <div>
                        <p className="text-slate-400 text-sm">Emergency</p>
                        <p className="text-lg font-semibold text-red-400">24/7 Department Available</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                 <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                    <Award size={20} className="text-amber-500" />
                    Recognition
                </h3>
                <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-sm text-slate-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        Best Hospital Dubai (2020)
                    </li>
                    <li className="flex items-center gap-3 text-sm text-slate-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        Best Patient Experience Middle East (2021)
                    </li>
                    <li className="flex items-center gap-3 text-sm text-slate-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        Best Neurology Hospital (2019)
                    </li>
                </ul>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;