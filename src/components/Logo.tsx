import React from 'react';

interface LogoProps {
  className?: string;
  lightText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', lightText = false }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img
        src="/images/milky-moon-logo.jpg"
        alt="Milky Moon Recruitment Consultancy Logo"
        className="h-12 w-auto shrink-0 rounded-xl object-contain bg-white p-0.5 shadow-sm"
      />
      <div className="flex flex-col leading-tight">
        <span
          className={`text-lg font-bold tracking-tight ${
            lightText ? 'text-white' : 'text-[#152747]'
          }`}
        >
          Milky Moon
        </span>
        <span
          className={`text-[11px] font-semibold uppercase tracking-wider ${
            lightText ? 'text-[#EAF2FF]/85' : 'text-[#1746A2]'
          }`}
        >
          Recruitment Consultancy
        </span>
      </div>
    </div>
  );
};
