import React from 'react';
import { X, Download, ZoomIn } from 'lucide-react';

interface ImageViewModalProps {
  imageUrl: string;
  title: string;
  onClose: () => void;
}

export const ImageViewModal: React.FC<ImageViewModalProps> = ({
  imageUrl,
  title,
  onClose,
}) => {
  if (!imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative max-w-5xl max-h-[90vh] bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ZoomIn className="w-4 h-4 text-blue-400" />
            <h3 className="font-semibold text-sm">{title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={imageUrl}
              download={`${title.toLowerCase().replace(/\s+/g, '_')}.png`}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded flex items-center gap-1 text-slate-200 transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Download
            </a>
            <button
              onClick={onClose}
              className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Image Preview Container */}
        <div className="p-3 bg-slate-950 flex items-center justify-center overflow-auto max-h-[calc(90vh-60px)]">
          <img
            src={imageUrl}
            alt={title}
            className="max-w-full max-h-[calc(90vh-90px)] object-contain rounded shadow"
          />
        </div>
      </div>
    </div>
  );
};
