import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, PhoneOff, Activity, Loader2 } from 'lucide-react';
import { LiveClient } from '../services/liveClient';

const ChatInterface: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const liveClientRef = useRef<LiveClient | null>(null);

  useEffect(() => {
    // Initialize the live client
    liveClientRef.current = new LiveClient();
    
    // Set up callbacks
    liveClientRef.current.onConnect = () => {
        setIsConnected(true);
        setIsConnecting(false);
    };
    liveClientRef.current.onDisconnect = () => {
        setIsConnected(false);
        setIsConnecting(false);
        setAudioLevel(0);
    };
    liveClientRef.current.onAudioLevel = (level) => {
        // Smooth out the level for better visuals
        setAudioLevel(prev => (prev * 0.8) + (level * 20 * 0.2)); 
    };

    return () => {
        // Cleanup on unmount
        if (liveClientRef.current) {
            liveClientRef.current.disconnect();
        }
    };
  }, []);

  const handleConnect = async () => {
    if (!liveClientRef.current) return;
    setIsConnecting(true);
    await liveClientRef.current.connect();
  };

  const handleDisconnect = () => {
    if (!liveClientRef.current) return;
    liveClientRef.current.disconnect();
  };

  return (
    <div className="h-screen flex flex-col bg-slate-900 text-white relative overflow-hidden">
      {/* Background Ambient Effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-blue-950 to-slate-900 pointer-events-none"></div>
      
      {/* Header */}
      <div className="relative z-10 p-6 flex justify-between items-center border-b border-white/10">
        <div>
            <h2 className="font-bold text-xl tracking-tight">Voice Agent</h2>
            <p className="text-sm text-blue-300">King's Virtual Assistant • Live Audio</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-medium border ${
            isConnected 
                ? 'bg-green-500/20 border-green-500/50 text-green-300' 
                : 'bg-slate-700/50 border-slate-600 text-slate-400'
        }`}>
            {isConnected ? 'LIVE CONNECTION' : 'DISCONNECTED'}
        </div>
      </div>

      {/* Main Visualizer Area */}
      <div className="flex-1 relative z-10 flex flex-col items-center justify-center p-8">
        
        {/* Central Orb / Visualizer */}
        <div className="relative flex items-center justify-center">
            {/* Outer ripples */}
            {isConnected && (
                <>
                    <div className="absolute w-64 h-64 rounded-full bg-blue-500/10 animate-ping" style={{ animationDuration: '3s' }}></div>
                    <div className="absolute w-48 h-48 rounded-full bg-blue-400/10 animate-ping" style={{ animationDuration: '2s' }}></div>
                </>
            )}
            
            {/* Core Circle */}
            <div 
                className={`relative w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_0_50px_rgba(59,130,246,0.5)]
                    ${isConnected ? 'bg-gradient-to-br from-blue-500 to-indigo-600 scale-100' : 'bg-slate-800 scale-90 grayscale'}
                `}
                style={{
                    transform: isConnected ? `scale(${1 + Math.min(audioLevel, 0.5)})` : 'scale(1)'
                }}
            >
                 {isConnecting ? (
                    <Loader2 size={40} className="animate-spin text-white/50" />
                 ) : (
                    <Activity size={40} className={`text-white transition-opacity ${isConnected ? 'opacity-100' : 'opacity-20'}`} />
                 )}
            </div>
        </div>

        {/* Status Text */}
        <div className="mt-12 text-center h-16">
            {isConnecting && (
                <p className="text-blue-200 animate-pulse text-lg">Establishing secure connection...</p>
            )}
            {isConnected && (
                <p className="text-blue-100 text-lg font-light tracking-wide">
                    {audioLevel > 0.05 ? "Listening..." : "King's Agent is ready"}
                </p>
            )}
            {!isConnected && !isConnecting && (
                <p className="text-slate-400 text-lg">Tap the microphone to start talking</p>
            )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="relative z-10 bg-slate-900/80 backdrop-blur-md border-t border-white/10 p-8">
        <div className="max-w-md mx-auto flex items-center justify-center gap-8">
            
            {!isConnected ? (
                <button
                    onClick={handleConnect}
                    disabled={isConnecting}
                    className="flex flex-col items-center gap-2 group"
                >
                    <div className="w-16 h-16 rounded-full bg-blue-600 hover:bg-blue-500 transition-all flex items-center justify-center shadow-lg group-hover:scale-105 group-active:scale-95">
                        <Mic size={28} className="text-white" />
                    </div>
                    <span className="text-sm font-medium text-blue-200">Start Call</span>
                </button>
            ) : (
                <>
                    <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="flex flex-col items-center gap-2 group"
                    >
                        <div className={`w-14 h-14 rounded-full border-2 transition-all flex items-center justify-center
                            ${isMuted 
                                ? 'border-red-500/50 bg-red-500/10 text-red-400' 
                                : 'border-slate-600 bg-slate-800 text-white hover:bg-slate-700'}
                        `}>
                            {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                        </div>
                        <span className="text-xs text-slate-400">{isMuted ? 'Unmute' : 'Mute'}</span>
                    </button>

                    <button
                        onClick={handleDisconnect}
                        className="flex flex-col items-center gap-2 group"
                    >
                        <div className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 transition-all flex items-center justify-center shadow-lg group-hover:scale-105 group-active:scale-95">
                            <PhoneOff size={28} className="text-white" />
                        </div>
                        <span className="text-sm font-medium text-red-200">End Call</span>
                    </button>
                </>
            )}
        </div>
        <p className="text-center text-xs text-slate-500 mt-6">
            Voice conversations are powered by Gemini Live. Ensure your microphone is enabled.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;