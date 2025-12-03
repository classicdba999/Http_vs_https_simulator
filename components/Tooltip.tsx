import React, { ReactNode } from 'react';

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: 'top' | 'bottom';
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children, position = 'top' }) => {
  return (
    <div className="group relative flex items-center justify-center">
      {children}
      <div 
        className={`
          absolute ${position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'} 
          hidden group-hover:flex flex-col items-center w-56 z-50 pointer-events-none transition-opacity opacity-0 group-hover:opacity-100 duration-200
        `}
      >
        <div className="bg-slate-800 text-xs text-slate-200 rounded-lg py-2 px-3 shadow-xl border border-slate-600 text-center leading-relaxed">
          {content}
        </div>
        {/* Arrow */}
        <div className={`
          w-3 h-3 rotate-45 bg-slate-800 border-slate-600
          ${position === 'top' ? '-mt-1.5 border-r border-b' : '-mb-1.5 border-l border-t order-first'}
        `}></div>
      </div>
    </div>
  );
};

export const InfoIcon: React.FC<{ tooltip: string }> = ({ tooltip }) => (
  <Tooltip content={tooltip}>
    <div className="w-4 h-4 rounded-full border border-slate-500 text-slate-500 flex items-center justify-center text-[10px] font-mono cursor-help hover:border-blue-400 hover:text-blue-400 transition-colors ml-2">
      ?
    </div>
  </Tooltip>
);