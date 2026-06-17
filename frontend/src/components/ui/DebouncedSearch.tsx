import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  delay?: number;
  className?: string;
  inputClassName?: string;
}

export const DebouncedSearch: React.FC<Props> = ({ value, onChange, placeholder = "Search...", delay = 300, className = '', inputClassName = 'bg-white border-slate-200 focus:border-emerald-500 text-slate-900' }) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    // If external value changes, sync it
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => onChange(localValue), delay);
    return () => clearTimeout(timer);
  }, [localValue, delay, onChange]);

  return (
    <div className={`relative w-full ${className}`}>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
      <input
        type="text"
        placeholder={placeholder}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        className={`w-full pl-11 pr-4 py-3 border rounded-xl outline-none font-medium text-sm transition-all ${inputClassName}`}
      />
    </div>
  );
};
