import React, { useEffect, useRef } from 'react';

interface AutoTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export const AutoTextarea: React.FC<AutoTextareaProps> = ({
  value,
  onChange,
  className = '',
  rows = 2,
  placeholder = 'Type your answer here...',
  ...props
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const resize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(textareaRef.current.scrollHeight, rows * 24)}px`;
    }
  };

  useEffect(() => {
    resize();
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => {
        onChange(e);
        resize();
      }}
      rows={rows}
      placeholder={placeholder}
      className={`w-full text-xs p-2 bg-slate-50/70 border border-slate-300 rounded focus:bg-white focus:border-[#0A2540] focus:ring-1 focus:ring-[#0A2540] leading-relaxed text-slate-900 resize-none overflow-hidden transition-all ${className}`}
      {...props}
    />
  );
};
