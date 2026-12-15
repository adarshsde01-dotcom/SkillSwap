import React from 'react';
import { ChevronDown } from 'lucide-react';

interface FilterOption {
  label: string;
  value: string;
}

interface FilterDropdownProps {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  className?: string;
}

export const FilterDropdown: React.FC<FilterDropdownProps> = ({
  label,
  value,
  options,
  onChange,
  className = '',
}) => {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none h-11 pl-3.5 pr-9 rounded-xl bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] text-sm font-medium text-[#171923] dark:text-[#F1F5F9] hover:border-[#737B8C]/50 dark:hover:border-[#475569] focus:border-[#5146E5] dark:focus:border-[#635BFF] cursor-pointer transition-colors"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="w-4 h-4 text-[#737B8C] dark:text-[#94A3B8] absolute right-3 pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
};
