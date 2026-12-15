import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-14 h-14 text-lg',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = 'md',
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  const initials = name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  if (!src || hasError) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} rounded-full bg-[#5146E5]/10 dark:bg-[#635BFF]/20 text-[#5146E5] dark:text-[#A5B4FC] font-semibold flex items-center justify-center shrink-0 border border-[#5146E5]/20 dark:border-[#635BFF]/30 ${className}`}
        aria-label={name}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${SIZE_CLASSES[size]} rounded-full object-cover shrink-0 border border-[#E8EAF0] dark:border-[#23283B] bg-[#F7F8FC] dark:bg-[#191D2D] ${className}`}
    />
  );
};
