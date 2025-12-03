import React from 'react';
import { HackerReaction } from '../types';

interface HackerTerminalProps {
  reaction: HackerReaction;
  isAnimating: boolean;
}

export const HackerTerminal: React.FC<HackerTerminalProps> = ({ reaction, isAnimating }) => {
  
  const getAvatar = () => {
    switch (reaction.mood) {
      case 'laughing': return '😈';
      case 'confused': return '😵‍💫';
      default: return '🕵️';
    }
  };

  const getStatusColor = () => {
    switch (reaction.mood) {
      case 'laughing': return 'text-red-500';
      case 'confused': return 'text-yellow-500';
      default: return 'text-slate-500';
    }
  };

  return (
    <div className="relative w-full h-full min-h-[300px] bg-black border-2 border-slate-700 rounded-lg overflow-hidden shadow-2xl flex flex-col">
      {/* Terminal Header */}
      <div className="bg-slate-800 px-4 py-2 flex items-center justify-between border-b border-slate-700">
        <div className="flex space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <span className="text-xs text-slate-400 font-mono">interceptor_v2.exe</span>
      </div>

      {/* Terminal Body */}
      <div className="flex-1 p-6 font-mono text-sm flex flex-col items-center justify-center space-y-6">
        
        {/* Avatar */}
        <div className={`text-6xl transition-transform duration-300 ${reaction.mood === 'laughing' ? 'animate-bounce' : ''}`}>
          {getAvatar()}
        </div>

        {/* Sniffer Output */}
        <div className="w-full bg-slate-900 p-4 rounded border border-slate-800 relative group">
          <div className="absolute -top-3 left-4 bg-slate-900 px-2 text-xs text-green-500 border border-slate-800 rounded">
            PACKET SNIFFER
          </div>
          {reaction.mood === 'waiting' ? (
             <div className="flex items-center space-x-2 text-slate-500">
               <span className="animate-pulse">listening for traffic...</span>
             </div>
          ) : (
            <div className="break-all text-green-400">
               <span className="text-slate-500 select-none">$ cat packet_data.txt</span><br/>
               {reaction.viewedContent}
            </div>
          )}
        </div>

        {/* Dialogue Bubble */}
        <div className={`transition-all duration-500 ${reaction.mood === 'waiting' ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
          <div className={`relative p-4 rounded-xl ${reaction.mood === 'laughing' ? 'bg-red-900/30 border-red-500/50' : 'bg-yellow-900/30 border-yellow-500/50'} border text-center`}>
             <p className={`font-bold ${getStatusColor()}`}>"{reaction.dialogue}"</p>
             {/* Tail */}
             <div className={`absolute -top-2 left-1/2 w-4 h-4 border-l border-t transform rotate-45 -translate-x-1/2 bg-black ${reaction.mood === 'laughing' ? 'border-red-500/50' : 'border-yellow-500/50'}`}></div>
          </div>
        </div>
      </div>
    </div>
  );
};