import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Trash2, Eye, Clipboard, CheckCircle2, AlertCircle } from 'lucide-react';

interface ScreenshotUploaderProps {
  id: string;
  title: string;
  subtext?: string;
  value: string;
  onChange: (dataUrl: string) => void;
  onOpenZoom?: (imageUrl: string, title: string) => void;
  noteValue?: string;
  onNoteChange?: (note: string) => void;
  recommendedAspect?: string;
}

export const ScreenshotUploader: React.FC<ScreenshotUploaderProps> = ({
  id,
  title,
  subtext = 'Include only the screenshot relevant to this task.',
  value,
  onChange,
  onOpenZoom,
  noteValue,
  onNoteChange,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [pastePrompt, setPastePrompt] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle direct paste when container is active
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (!containerRef.current?.contains(document.activeElement) && !pastePrompt) return;
      
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            processFile(blob);
            e.preventDefault();
            setPastePrompt(false);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [pastePrompt]);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, JPEG, WEBP, etc.).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        onChange(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="my-3 screenshot-block">
      <input
        ref={fileInputRef}
        type="file"
        id={`file-${id}`}
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {!value ? (
        <div
          ref={containerRef}
          tabIndex={0}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          onFocus={() => setPastePrompt(true)}
          onBlur={() => setPastePrompt(false)}
          className={`relative border-2 border-dashed rounded-md p-6 text-center transition-all cursor-pointer select-none bg-slate-50/70 hover:bg-slate-100/90 ${
            isDragging
              ? 'border-blue-600 bg-blue-50/50 scale-[0.99]'
              : 'border-slate-300 hover:border-slate-400'
          } focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600`}
        >
          <div className="flex flex-col items-center justify-center space-y-2 py-4">
            <div className="w-12 h-12 rounded-full bg-slate-200/80 flex items-center justify-center text-slate-600">
              <ImageIcon className="w-6 h-6 stroke-[1.5]" />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold tracking-wider text-slate-700 uppercase">
                PASTE SCREENSHOT HERE
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {subtext}
              </p>
            </div>

            {/* Action options */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-slate-200 shadow-2xs font-medium text-slate-700">
                <Upload className="w-3.5 h-3.5 text-blue-600" /> Browse File
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-slate-200 shadow-2xs font-medium text-slate-700">
                <Clipboard className="w-3.5 h-3.5 text-emerald-600" /> Press Ctrl+V to Paste
              </span>
              <span className="text-[11px] text-slate-400">or drag & drop image</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="border border-slate-300 rounded-md bg-white p-3 shadow-2xs">
          <div className="relative group rounded overflow-hidden bg-slate-900/5 border border-slate-200">
            <img
              src={value}
              alt={title}
              className="w-full max-h-[380px] object-contain mx-auto block bg-white"
            />

            {/* Screen overlay actions */}
            <div className="absolute top-2 right-2 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity print:hidden">
              {onOpenZoom && (
                <button
                  type="button"
                  onClick={() => onOpenZoom(value, title)}
                  className="px-2.5 py-1 bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-medium rounded shadow flex items-center gap-1 backdrop-blur-sm"
                  title="View Full Size"
                >
                  <Eye className="w-3.5 h-3.5" /> Fullscreen
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-medium rounded shadow flex items-center gap-1 backdrop-blur-sm"
                title="Replace Screenshot"
              >
                <Upload className="w-3.5 h-3.5" /> Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="px-2.5 py-1 bg-rose-700/90 hover:bg-rose-800 text-white text-xs font-medium rounded shadow flex items-center gap-1 backdrop-blur-sm"
                title="Remove Screenshot"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>

            {/* Attached status badge */}
            <div className="absolute bottom-2 left-2 bg-emerald-700/90 text-white text-[11px] font-medium px-2 py-0.5 rounded shadow-2xs flex items-center gap-1 backdrop-blur-sm print:hidden">
              <CheckCircle2 className="w-3 h-3" /> Screenshot Attached
            </div>
          </div>

          {/* Optional Caption / Note for cadet */}
          {onNoteChange && (
            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap">Caption/Note:</span>
              <input
                type="text"
                value={noteValue || ''}
                onChange={(e) => onNoteChange(e.target.value)}
                className="w-full text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
