import React, { useState } from 'react';
import { Folder, FolderPlus, FileText, FileSpreadsheet, Image as ImageIcon, Camera, CheckCircle2, AlertTriangle, Monitor } from 'lucide-react';

interface InteractiveFolderBuilderProps {
  mode: 'activity1' | 'activity5';
  studentName: string;
  onCaptureScreenshot?: (dataUrl: string) => void;
}

export const InteractiveFolderBuilder: React.FC<InteractiveFolderBuilderProps> = ({
  mode,
  studentName,
  onCaptureScreenshot,
}) => {
  const parts = studentName.trim().split(' ').filter(Boolean);
  const lastName = parts.length > 0 ? parts[parts.length - 1] : 'Lastname';
  const firstName = parts.length > 1 ? parts.slice(0, -1).join('_') : 'Firstname';

  const [folderName, setFolderName] = useState<string>(`ICT_LAB1_${lastName}_${firstName}`);
  const [docFolder, setDocFolder] = useState<string>('DOCUMENT');
  const [dataFolder, setDataFolder] = useState<string>('DATA');
  const [screenshotsFolder, setScreenshotsFolder] = useState<string>('SCREENSHOTS');

  // Keep folder name updated if studentName changes and default was untouched
  React.useEffect(() => {
    if (studentName) {
      const p = studentName.trim().split(' ').filter(Boolean);
      const l = p.length > 0 ? p[p.length - 1] : 'Lastname';
      const f = p.length > 1 ? p.slice(0, -1).join('_') : 'Firstname';
      setFolderName(`ICT_LAB1_${l}_${f}`);
    }
  }, [studentName]);

  const isValidName = folderName.startsWith('ICT_LAB1_') && !folderName.includes(' ');

  // Generate simulated Windows / Desktop File Explorer screenshot
  const handleGenerateExplorerImage = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 920;
    canvas.height = 460;

    // Window frame background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Title bar (Windows Explorer Style)
    ctx.fillStyle = '#0F2A4A';
    ctx.fillRect(0, 0, canvas.width, 40);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '13px Segoe UI, Arial, sans-serif';
    ctx.fillText(`File Explorer - Desktop > ${folderName}`, 16, 25);

    // Navigation address bar
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 40, canvas.width, 38);
    ctx.fillStyle = '#64748B';
    ctx.font = '12px Segoe UI, Arial, sans-serif';
    ctx.fillText(`📍 This PC > Desktop > ${folderName}`, 16, 64);

    // Left sidebar (Quick Access)
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 78, 200, canvas.height - 78);
    ctx.strokeStyle = '#E2E8F0';
    ctx.strokeRect(0, 78, 200, canvas.height - 78);

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 12px Segoe UI, Arial, sans-serif';
    ctx.fillText('Quick access', 16, 105);
    ctx.font = '12px Segoe UI, Arial, sans-serif';
    ctx.fillText('📁 Desktop', 24, 130);
    ctx.fillText('📁 Documents', 24, 155);
    ctx.fillText('📁 Downloads', 24, 180);
    ctx.fillText('💻 M/V HCDC Station', 24, 210);

    // Main content area
    const contentX = 220;
    let curY = 110;

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 14px Segoe UI, Arial, sans-serif';
    ctx.fillText(`Directory: ${folderName}`, contentX, curY);

    curY += 28;
    ctx.font = '12px Segoe UI, Arial, sans-serif';

    if (mode === 'activity1') {
      // Activity 1: Show 3 main subfolders
      const items = [
        { name: docFolder || 'DOCUMENT', type: 'Folder', icon: '📁' },
        { name: dataFolder || 'DATA', type: 'Folder', icon: '📁' },
        { name: screenshotsFolder || 'SCREENSHOTS', type: 'Folder', icon: '📁' },
      ];

      items.forEach((item, idx) => {
        ctx.fillStyle = idx % 2 === 0 ? '#F1F5F9' : '#FFFFFF';
        ctx.fillRect(contentX, curY - 16, 660, 32);
        ctx.strokeStyle = '#E2E8F0';
        ctx.strokeRect(contentX, curY - 16, 660, 32);

        ctx.fillStyle = '#0F2A4A';
        ctx.font = 'bold 12px Segoe UI, Arial, sans-serif';
        ctx.fillText(`📁  ${item.name}`, contentX + 12, curY + 5);

        ctx.fillStyle = '#64748B';
        ctx.font = '11px Segoe UI, Arial, sans-serif';
        ctx.fillText('File folder', contentX + 320, curY + 5);
        ctx.fillText(new Date().toLocaleDateString(), contentX + 520, curY + 5);

        curY += 38;
      });
    } else {
      // Activity 5: Show complete nested verified hierarchy
      const items = [
        { name: `📁 ${docFolder || 'DOCUMENT'}/`, type: 'File Folder', sub: true },
        { name: `     📄 ICT_Observation_${lastName}.docx`, type: 'Microsoft Word Document', sub: false },
        { name: `📁 ${dataFolder || 'DATA'}/`, type: 'File Folder', sub: true },
        { name: `     📊 Shipboard_Supply_Data.xlsx`, type: 'Microsoft Excel Worksheet', sub: false },
        { name: `     📊 Shipboard_Supply_Data_Checked.xlsx`, type: 'Microsoft Excel Worksheet', sub: false },
        { name: `📁 ${screenshotsFolder || 'SCREENSHOTS'}/`, type: 'File Folder', sub: true },
        { name: `     🖼️ Screenshot_1_FolderStructure.png`, type: 'PNG Image File', sub: false },
        { name: `     🖼️ Screenshot_2_Document.png`, type: 'PNG Image File', sub: false },
        { name: `     🖼️ Screenshot_3_ProcessedData.png`, type: 'PNG Image File', sub: false },
        { name: `     🖼️ Screenshot_4_CorrectedData.png`, type: 'PNG Image File', sub: false },
      ];

      items.forEach((item, idx) => {
        ctx.fillStyle = item.sub ? '#F1F5F9' : '#FFFFFF';
        ctx.fillRect(contentX, curY - 14, 660, 24);

        ctx.fillStyle = item.sub ? '#0F2A4A' : '#334155';
        ctx.font = item.sub ? 'bold 12px Segoe UI, Arial, sans-serif' : '11.5px Segoe UI, Arial, sans-serif';
        ctx.fillText(item.name, contentX + 8, curY + 3);

        ctx.fillStyle = '#64748B';
        ctx.font = '11px Segoe UI, Arial, sans-serif';
        ctx.fillText(item.type, contentX + 380, curY + 3);

        curY += 26;
      });
    }

    // Status bar at bottom
    ctx.fillStyle = '#0F2A4A';
    ctx.fillRect(0, canvas.height - 24, canvas.width, 24);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '11px Segoe UI, Arial, sans-serif';
    ctx.fillText(`✓ Standardized Naming Convention Verified • Holy Cross of Davao College - CME Station`, 16, canvas.height - 8);

    const dataUrl = canvas.toDataURL('image/png');
    if (onCaptureScreenshot) {
      onCaptureScreenshot(dataUrl);
    }
  };

  return (
    <div className="border border-slate-200 rounded-md bg-white overflow-hidden shadow-2xs my-3 print:border-slate-300">
      {/* Header */}
      <div className="bg-slate-900 text-white px-3 py-2 flex flex-wrap items-center justify-between text-xs gap-2">
        <div className="flex items-center gap-2 font-mono">
          <Monitor className="w-4 h-4 text-sky-400" />
          <span className="font-semibold text-slate-100">
            {mode === 'activity1'
              ? 'Directory Structure Setup: Desktop/ICT_LAB1_...'
              : 'Final Directory Audit & Layout Verification'}
          </span>
        </div>
        {onCaptureScreenshot && (
          <button
            type="button"
            onClick={handleGenerateExplorerImage}
            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded text-[11px] flex items-center gap-1 transition-colors print:hidden"
            title="Generate directory proof screenshot and attach below"
          >
            <Camera className="w-3.5 h-3.5" /> Attach As Screenshot Proof
          </button>
        )}
      </div>

      {/* Directory Builder Box */}
      <div className="p-3.5 bg-slate-50 space-y-3">
        <div className="bg-white p-3 rounded border border-slate-200 shadow-2xs space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2">
            <span className="font-semibold text-slate-700">Standardized Main Folder Name:</span>
            <div className="flex items-center gap-1 font-mono">
              <input
                type="text"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                className="px-2 py-1 border border-slate-300 rounded font-semibold text-xs text-blue-900 bg-blue-50/50 w-72 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
              {isValidName ? (
                <span className="text-emerald-700 text-xs font-semibold flex items-center gap-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                </span>
              ) : (
                <span className="text-amber-700 text-xs font-semibold flex items-center gap-0.5">
                  <AlertTriangle className="w-3.5 h-3.5" /> Follow format
                </span>
              )}
            </div>
          </div>

          {/* Tree View Display */}
          <div className="font-mono text-xs text-slate-800 bg-slate-900/5 p-3 rounded border border-slate-200/80 leading-relaxed">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <Folder className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>{folderName || 'ICT_LAB1_Lastname_Firstname'}</span>
            </div>

            <div className="pl-6 pt-1.5 space-y-1.5 border-l-2 border-slate-300 ml-2">
              {/* DOCUMENT */}
              <div>
                <div className="flex items-center gap-1.5 text-blue-900 font-semibold">
                  <Folder className="w-3.5 h-3.5 text-blue-500 fill-blue-500" />
                  <span>DOCUMENT/</span>
                </div>
                {mode === 'activity5' && (
                  <div className="pl-5 pt-0.5 text-slate-600 flex items-center gap-1 text-[11px]">
                    <FileText className="w-3 h-3 text-blue-600" />
                    <span>ICT_Observation_{lastName}.docx</span>
                  </div>
                )}
              </div>

              {/* DATA */}
              <div>
                <div className="flex items-center gap-1.5 text-emerald-900 font-semibold">
                  <Folder className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" />
                  <span>DATA/</span>
                </div>
                {mode === 'activity5' && (
                  <div className="pl-5 pt-0.5 text-slate-600 space-y-0.5 text-[11px]">
                    <div className="flex items-center gap-1">
                      <FileSpreadsheet className="w-3 h-3 text-emerald-600" />
                      <span>Shipboard_Supply_Data.xlsx</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileSpreadsheet className="w-3 h-3 text-emerald-600" />
                      <span>Shipboard_Supply_Data_Checked.xlsx</span>
                    </div>
                  </div>
                )}
              </div>

              {/* SCREENSHOTS */}
              <div>
                <div className="flex items-center gap-1.5 text-purple-900 font-semibold">
                  <Folder className="w-3.5 h-3.5 text-purple-500 fill-purple-500" />
                  <span>SCREENSHOTS/</span>
                </div>
                {mode === 'activity5' && (
                  <div className="pl-5 pt-0.5 text-slate-500 italic text-[11px] flex items-center gap-1">
                    <ImageIcon className="w-3 h-3 text-purple-600" />
                    <span>[Screenshot Image Files: Proofs 1 to 5]</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
