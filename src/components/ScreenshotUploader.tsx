import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Trash2, Eye, Clipboard, CheckCircle2 } from 'lucide-react';

interface ScreenshotUploaderProps {
  id: string;
  title: string;
  subtext?: string;
  value: string;
  onChange: (dataUrl: string) => void;
  onOpenZoom?: (imageUrl: string, title: string) => void;
  noteValue?: string;
  onNoteChange?: (note: string) => void;
}

// Compress and resize images client-side to prevent localStorage overflow and maintain crisp PDF exports
function compressImage(file: File | Blob, maxWidth = 1200, maxHeight = 800, quality = 0.88): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }

        // Draw with high quality smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to optimized JPEG data URL
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.onerror = () => reject(new Error('Failed to load image for processing'));
      img.src = event.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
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
  const [isProcessing, setIsProcessing] = useState(false);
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

  const processFile = async (file: File | Blob) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, JPEG, WEBP, etc.).');
      return;
    }

    try {
      setIsProcessing(true);
      const optimizedDataUrl = await compressImage(file, 1200, 800, 0.88);
      onChange(optimizedDataUrl);
    } catch (err) {
      console.error('Error processing image:', err);
      // Fallback to raw reader
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) onChange(result);
      };
      reader.readAsDataURL(file);
    } finally {
      setIsProcessing(false);
    }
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
    <div className="my-2 screenshot-block">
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
          className={`relative border-2 border-dashed rounded p-3 text-center transition-all cursor-pointer select-none bg-slate-50/70 hover:bg-slate-100/90 ${
            isDragging
              ? 'border-blue-600 bg-blue-50/50 scale-[0.99]'
              : 'border-slate-300 hover:border-slate-400'
          } focus:outline-none focus:ring-1 focus:ring-blue-600`}
        >
          <div className="flex flex-col items-center justify-center space-y-1.5 py-1">
            <div className="w-8 h-8 rounded-full bg-slate-200/80 flex items-center justify-center text-slate-600">
              <ImageIcon className="w-4 h-4 stroke-[1.5]" />
            </div>

            <div className="space-y-0.5">
              <p className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                {isProcessing ? 'Processing image...' : 'PASTE SCREENSHOT HERE'}
              </p>
              <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                {subtext}
              </p>
            </div>

            {/* Action options */}
            <div className="pt-1 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 shadow-2xs font-medium text-slate-700">
                <Upload className="w-3 h-3 text-blue-600" /> Browse File
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 shadow-2xs font-medium text-slate-700">
                <Clipboard className="w-3 h-3 text-emerald-600" /> Ctrl+V to Paste
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="border border-slate-300 rounded bg-white p-2 shadow-2xs">
          <div className="relative group rounded overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
            <img
              src={value}
              alt={title}
              className="w-auto h-40 sm:h-44 max-h-44 object-contain mx-auto block bg-white"
            />

            {/* Screen overlay actions */}
            <div className="absolute top-1.5 right-1.5 flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity print:hidden">
              {onOpenZoom && (
                <button
                  type="button"
                  onClick={() => onOpenZoom(value, title)}
                  className="px-2 py-0.5 bg-slate-900/80 hover:bg-slate-900 text-white text-[11px] font-medium rounded shadow flex items-center gap-1 backdrop-blur-sm"
                  title="View Full Size"
                >
                  <Eye className="w-3 h-3" /> Fullscreen
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2 py-0.5 bg-slate-900/80 hover:bg-slate-900 text-white text-[11px] font-medium rounded shadow flex items-center gap-1 backdrop-blur-sm"
                title="Replace Screenshot"
              >
                <Upload className="w-3 h-3" /> Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="px-2 py-0.5 bg-rose-700/90 hover:bg-rose-800 text-white text-[11px] font-medium rounded shadow flex items-center gap-1 backdrop-blur-sm"
                title="Remove Screenshot"
              >
                <Trash2 className="w-3 h-3" /> Remove
              </button>
            </div>

            {/* Attached status badge */}
            <div className="absolute bottom-1.5 left-1.5 bg-emerald-700/90 text-white text-[10px] font-medium px-1.5 py-0.5 rounded shadow-2xs flex items-center gap-1 backdrop-blur-sm print:hidden">
              <CheckCircle2 className="w-2.5 h-2.5" /> Attached
            </div>
          </div>

          {/* Optional Caption / Note */}
          {onNoteChange && (
            <div className="mt-1.5 pt-1 border-t border-slate-100 flex items-center gap-2">
              <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">Note:</span>
              <input
                type="text"
                value={noteValue || ''}
                onChange={(e) => onNoteChange(e.target.value)}
                className="w-full text-xs px-2 py-0.5 bg-slate-50 border border-slate-200 rounded text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
