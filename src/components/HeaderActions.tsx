import React, { useRef } from 'react';
import { Save, Printer, Download, Upload, RotateCcw, CheckCircle2, Sparkles, FileDown, Loader2 } from 'lucide-react';
import { LabExerciseState } from '../types/lab';

interface HeaderActionsProps {
  lastSavedTime: string | null;
  isGeneratingPdf?: boolean;
  onSaveManual: () => void;
  onExportJSON: () => void;
  onImportJSON: (data: Partial<LabExerciseState>) => void;
  onFillSampleData: () => void;
  onReset: () => void;
  completionRate: number;
}

export const HeaderActions: React.FC<HeaderActionsProps> = ({
  lastSavedTime,
  isGeneratingPdf = false,
  onSaveManual,
  onExportJSON,
  onImportJSON,
  onFillSampleData,
  onReset,
  completionRate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        onImportJSON(json);
      } catch (err) {
        alert('Invalid JSON backup file. Please select a valid ICT Lab 1 output file.');
      }
    };
    reader.readAsText(file);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="sticky top-0 z-40 bg-slate-900/95 text-white backdrop-blur-md border-b border-slate-800 px-4 py-2.5 shadow-md print:hidden">
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left: Brand & Auto-save Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold tracking-wide text-slate-100">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>ICT Lab 1 Interactive Manual</span>
          </div>

          <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400 border-l border-slate-700 pl-3">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>{lastSavedTime ? `Auto-saved at ${lastSavedTime}` : 'All changes saved locally'}</span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Completion badge */}
          <div className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded text-[11px] font-mono text-sky-300">
            Progress: <span className="font-bold text-white">{completionRate}%</span>
          </div>

          {/* Fill Demo Sample */}
          <button
            type="button"
            onClick={onFillSampleData}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded border border-slate-700 text-xs font-medium flex items-center gap-1 transition-colors"
            title="Load sample answers and verify all interactive sections"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Sample Answers
          </button>

          {/* Export JSON backup */}
          <button
            type="button"
            onClick={onExportJSON}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded border border-slate-700 text-xs font-medium flex items-center gap-1 transition-colors"
            title="Download JSON save file to backup your answers & screenshots"
          >
            <Download className="w-3.5 h-3.5" /> Backup (.json)
          </button>

          {/* Import JSON */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded border border-slate-700 text-xs font-medium flex items-center gap-1 transition-colors"
            title="Load previous JSON output file"
          >
            <Upload className="w-3.5 h-3.5" /> Load Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Save Output & Download PDF */}
          <button
            type="button"
            disabled={isGeneratingPdf}
            onClick={onSaveManual}
            className="px-3.5 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white rounded font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            title="Save answers locally and download completed PDF file"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving PDF...</span>
              </>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5" />
                <span>Save Output (Download PDF)</span>
              </>
            )}
          </button>

          {/* Print / Save as PDF */}
          <button
            type="button"
            onClick={handlePrint}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
            title="Open browser print dialog to print or save as PDF"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>

          {/* Reset */}
          <button
            type="button"
            onClick={onReset}
            className="p-1 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 rounded transition-colors"
            title="Clear all fields and reset form"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

