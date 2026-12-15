import React from 'react';

interface BrandLogoProps {
  className?: string;
  showWordmark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  showWordmark = true,
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <div className="w-8 h-8 rounded-[10px] bg-[#5146E5] flex items-center justify-center shadow-sm shrink-0">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M7 8H17M17 8L13.5 4.5M17 8L13.5 11.5"
            stroke="white"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17 16H7M7 16L10.5 12.5M7 16L10.5 19.5"
            stroke="#93C5FD"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showWordmark && (
        <span className="font-display text-[17px] font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9] whitespace-nowrap shrink-0">
          SkillSwap
        </span>
      )}
    </div>
  );
};
