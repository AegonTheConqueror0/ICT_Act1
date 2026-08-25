import React from 'react';
import { FileText, Camera, CheckCircle2 } from 'lucide-react';
import { ObservationReportData } from '../types/lab';

interface InteractiveObservationEditorProps {
  data: ObservationReportData;
  studentName: string;
  onChange: (data: ObservationReportData) => void;
  onCaptureScreenshot?: (dataUrl: string) => void;
}

export const InteractiveObservationEditor: React.FC<InteractiveObservationEditorProps> = ({
  data,
  studentName,
  onChange,
  onCaptureScreenshot,
}) => {
  const cadetNameDisplay = data.cadetName || studentName || 'Cadet Name';
  const lastName = studentName ? studentName.trim().split(' ').pop() || 'Lastname' : 'Lastname';
  const expectedFilename = `ICT_Observation_${lastName}`;

  const handleTextChange = (field: keyof ObservationReportData, value: string) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  // Generate a realistic word processor document screenshot
  const handleGenerateDocumentImage = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 900;
    canvas.height = 480;

    // Window Background (Simulated Word Processor / Document App)
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // App top bar
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(0, 0, canvas.width, 42);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px Segoe UI, Arial, sans-serif';
    ctx.fillText(`Word Processor - ${expectedFilename}.docx [DOCUMENT/]`, 20, 26);

    // Ribbon toolbar bar
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 42, canvas.width, 36);
    ctx.fillStyle = '#64748B';
    ctx.font = '12px Segoe UI, Arial, sans-serif';
    ctx.fillText('File   Home   Insert   Layout   References   Review   View   |   Font: Arial 12pt   |   Alignment: Justify', 20, 65);

    // Paper page
    const paperX = 60;
    const paperY = 95;
    const paperW = 780;
    const paperH = 360;

    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillRect(paperX, paperY, paperW, paperH);

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Document header rule & text
    ctx.fillStyle = '#0F2A4A';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText('M/V HCDC VOYAGER - BASIC ICT OBSERVATION REPORT', paperX + 40, paperY + 50);

    // Divider line
    ctx.strokeStyle = '#0F2A4A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(paperX + 40, paperY + 65);
    ctx.lineTo(paperX + paperW - 40, paperY + 65);
    ctx.stroke();

    // Meta line
    ctx.fillStyle = '#1E293B';
    ctx.font = '13px Arial, sans-serif';
    const metaText = `Name: ${cadetNameDisplay}   |   Position: ${data.position || 'Cadet'}   |   Location: ${data.location || 'Bridge'}`;
    ctx.fillText(metaText, paperX + 40, paperY + 95);

    // Observation header
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText('Observation Report:', paperX + 40, paperY + 135);

    // Observation body text
    ctx.font = '13px Arial, sans-serif';
    ctx.fillStyle = '#334155';
    const text = data.observationText || 'Workstation hardware is secure and functional. Monitor display is clear with no flickering. Keyboard, mouse, and LAN connectivity are verified operational prior to watch departure.';
    
    // Simple text wrapper
    const maxWidth = paperW - 80;
    const words = text.split(' ');
    let line = '';
    let curY = paperY + 160;

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line, paperX + 40, curY);
        line = words[i] + ' ';
        curY += 22;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, paperX + 40, curY);

    // Signature stamp
    ctx.fillStyle = '#0F2A4A';
    ctx.font = 'italic 11px Arial, sans-serif';
    ctx.fillText(`Prepared by Cadet: ${cadetNameDisplay} • Certified ICT Laboratory Exercise 1`, paperX + 40, paperY + paperH - 30);

    const dataUrl = canvas.toDataURL('image/png');
    if (onCaptureScreenshot) {
      onCaptureScreenshot(dataUrl);
    }
  };

  return (
    <div className="border border-slate-200 rounded-md bg-white overflow-hidden shadow-2xs my-3 print:border-slate-300">
      {/* Editor Header */}
      <div className="bg-slate-900 text-white px-3 py-2 flex flex-wrap items-center justify-between text-xs gap-2">
        <div className="flex items-center gap-2 font-mono">
          <FileText className="w-4 h-4 text-blue-400" />
          <span className="font-semibold text-slate-100">
            Document Preparation: {expectedFilename}.docx
          </span>
        </div>
        {onCaptureScreenshot && (
          <button
            type="button"
            onClick={handleGenerateDocumentImage}
            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded text-[11px] flex items-center gap-1 transition-colors print:hidden"
            title="Render this document and attach to screenshot section below"
          >
            <Camera className="w-3.5 h-3.5" /> Attach As Screenshot Proof
          </button>
        )}
      </div>

      {/* Simulated Word Sheet */}
      <div className="p-4 bg-slate-50 border-b border-slate-200">
        <div className="bg-white border border-slate-300 rounded shadow-sm p-4 space-y-3 font-sans">
          <div className="border-b-2 border-slate-900 pb-2">
            <h4 className="font-bold text-sm tracking-wide text-slate-900">
              M/V HCDC VOYAGER - BASIC ICT OBSERVATION REPORT
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs bg-slate-50 p-2.5 rounded border border-slate-200">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-0.5">Cadet Name:</label>
              <input
                type="text"
                value={data.cadetName || studentName}
                onChange={(e) => handleTextChange('cadetName', e.target.value)}
                className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-800 font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-0.5">Position:</label>
              <input
                type="text"
                value={data.position}
                onChange={(e) => handleTextChange('position', e.target.value)}
                className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-800 focus:ring-1 focus:ring-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-0.5">Location:</label>
              <select
                value={data.location}
                onChange={(e) => handleTextChange('location', e.target.value)}
                className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-800 font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none"
              >
                <option value="Bridge">Bridge</option>
                <option value="Engine Room">Engine Room</option>
                <option value="Crew Area">Crew Area</option>
                <option value="Master Cabin">Master Cabin</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Observation (2-3 sentences describing workstation condition):
            </label>
            <textarea
              rows={3}
              value={data.observationText}
              onChange={(e) => handleTextChange('observationText', e.target.value)}
              className="w-full px-3 py-2 text-xs text-slate-800 bg-white border border-slate-200 rounded leading-relaxed focus:ring-1 focus:ring-blue-600 focus:outline-none resize-y"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span className="font-mono">Save Path: DOCUMENT/{expectedFilename}.docx</span>
            <span className="text-emerald-700 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Ready for verification
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
