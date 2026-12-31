import React from 'react';

interface LogoProps {
  className?: string;
  lightText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', lightText = false }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1746A2] shadow-md shadow-[#1746A2]/25">
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-7 w-7"
          aria-hidden="true"
        >
          {/* Globe meridians and parallels */}
          <circle cx="24" cy="24" r="15" stroke="#EAF2FF" strokeWidth="1.8" strokeOpacity="0.85" />
          <ellipse cx="24" cy="24" rx="7.5" ry="15" stroke="#EAF2FF" strokeWidth="1.5" strokeOpacity="0.7" />
          <path d="M10 24H38" stroke="#EAF2FF" strokeWidth="1.5" strokeOpacity="0.7" />
          {/* Crescent Moon overlay */}
          <path
            d="M29.5 11.5C24.8 12.6 21.3 16.8 21.3 21.9C21.3 27.8 26.1 32.6 32 32.6C33.5 32.6 34.9 32.3 36.2 31.7C33.9 34.8 30.2 36.8 26 36.8C19 36.8 13.3 31.1 13.3 24.1C13.3 17.5 18.4 12.1 24.9 11.5C26.5 11.3 28 11.3 29.5 11.5Z"
            fill="#FFFFFF"
          />
          {/* Subtle star */}
          <circle cx="33.5" cy="15.5" r="1.6" fill="#EAF2FF" />
        </svg>
      </div>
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
