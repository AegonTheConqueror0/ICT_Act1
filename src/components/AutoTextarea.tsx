import React, { useEffect, useRef } from 'react';

interface AutoTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  minRows?: number;
}

export const AutoTextarea: React.FC<AutoTextareaProps> = ({
  value,
  onChange,
  className = '',
  rows = 2,
  minRows = 2,
  placeholder = 'Type your answer here...',
  ...props
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const resize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.max(textareaRef.current.scrollHeight, (minRows || rows) * 22);
      textareaRef.current.style.height = `${newHeight}px`;
      // Synchronize DOM text content for DOM cloning & PDF generators
      textareaRef.current.textContent = textareaRef.current.value;
      textareaRef.current.innerHTML = textareaRef.current.value;
    }
  };

  useEffect(() => {
    resize();
  }, [value, minRows, rows]);

  return (
    <div className="w-full relative">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => {
          onChange(e);
          resize();
        }}
        rows={rows}
        placeholder={placeholder}
        className={`w-full text-xs p-2.5 bg-slate-50/80 border border-slate-300 rounded focus:bg-white focus:border-[#0A2540] focus:ring-1 focus:ring-[#0A2540] leading-relaxed text-slate-900 resize-none overflow-hidden transition-colors ${className}`}
        {...props}
      />
    </div>
  );
};
