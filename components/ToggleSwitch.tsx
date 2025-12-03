import React from 'react';
import { Protocol } from '../types';

interface ToggleSwitchProps {
  value: Protocol;
  onChange: (val: Protocol) => void;
  disabled?: boolean;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ value, onChange, disabled }) => {
  const isHttps = value === Protocol.HTTPS;

  return (
    <div className="flex items-center space-x-3">
      <span className={`text-sm font-bold ${!isHttps ? 'text-red-400' : 'text-slate-400'}`}>HTTP</span>
      <button
        onClick={() => onChange(isHttps ? Protocol.HTTP : Protocol.HTTPS)}
        disabled={disabled}
        className={`
          relative inline-flex h-8 w-16 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900
          ${isHttps ? 'bg-green-500 focus:ring-green-500' : 'bg-red-500 focus:ring-red-500'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <span
          className={`
            inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-200 ease-in-out
            ${isHttps ? 'translate-x-9' : 'translate-x-1'}
          `}
        />
        {/* Lock Icons inside the track for extra flair */}
        <div className="absolute inset-0 flex justify-between items-center px-2 pointer-events-none text-[10px] font-mono text-white/80">
          <span className={isHttps ? 'opacity-0' : 'opacity-100'}>🔓</span>
          <span className={!isHttps ? 'opacity-0' : 'opacity-100'}>🔒</span>
        </div>
      </button>
      <span className={`text-sm font-bold ${isHttps ? 'text-green-400' : 'text-slate-400'}`}>HTTPS</span>
    </div>
  );
};