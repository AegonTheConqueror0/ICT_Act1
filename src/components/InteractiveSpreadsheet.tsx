import React, { useState } from 'react';
import { Table, Calculator, Check, AlertCircle, Camera, RotateCcw, Info } from 'lucide-react';
import { SpreadsheetRow } from '../types/lab';

interface InteractiveSpreadsheetProps {
  mode: 'activity3' | 'activity4';
  data: SpreadsheetRow[];
  onChange: (data: SpreadsheetRow[]) => void;
  onCaptureScreenshot?: (dataUrl: string) => void;
}

export const InteractiveSpreadsheet: React.FC<InteractiveSpreadsheetProps> = ({
  mode,
  data,
  onChange,
  onCaptureScreenshot,
}) => {
  const [activeFormulaRow, setActiveFormulaRow] = useState<number | null>(null);
  const [customFormula, setCustomFormula] = useState<string>('=SUM(Bridge:Crew Area)');
  const [statusFormula, setStatusFormula] = useState<string>('=IF(Total>=Minimum, "SUFFICIENT", "LOW")');

  // Handle cell numeric edits
  const handleCellChange = (rowIndex: number, field: 'bridge' | 'engineRoom' | 'crewArea' | 'minimum', value: number) => {
    const newData = [...data];
    newData[rowIndex] = {
      ...newData[rowIndex],
      [field]: value,
    };
    // Recalculate row
    const total = (newData[rowIndex].bridge || 0) + (newData[rowIndex].engineRoom || 0) + (newData[rowIndex].crewArea || 0);
    newData[rowIndex].total = total;
    newData[rowIndex].status = total >= newData[rowIndex].minimum ? 'SUFFICIENT' : 'LOW';
    onChange(newData);
  };

  // Auto calculate all rows with proper spreadsheet logic
  const handleAutoCalculateAll = () => {
    const updated = data.map((row) => {
      const total = Number(row.bridge || 0) + Number(row.engineRoom || 0) + Number(row.crewArea || 0);
      const status: 'SUFFICIENT' | 'LOW' = total >= Number(row.minimum || 0) ? 'SUFFICIENT' : 'LOW';
      return {
        ...row,
        total,
        status,
        totalFormula: '=SUM(B:D)',
        statusFormula: '=IF(E>=F, "SUFFICIENT", "LOW")',
      };
    });
    onChange(updated);
  };

  // Generate a clean rendered image snapshot of the spreadsheet table
  const handleGenerateTableImage = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 900;
    canvas.height = 460;

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // App header bar (Maritime Spreadsheet Theme)
    ctx.fillStyle = '#0F2A4A';
    ctx.fillRect(0, 0, canvas.width, 50);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial, sans-serif';
    const titleText = mode === 'activity3'
      ? 'Shipboard_Supply_Data.xlsx - M/V HCDC Voyager Inventory'
      : 'Shipboard_Supply_Data_Checked.xlsx - Verified Inventory Dataset';
    ctx.fillText(titleText, 20, 32);

    // Formula bar
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 50, canvas.width, 36);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 13px Courier New, monospace';
    ctx.fillText('fx', 20, 73);
    ctx.font = '13px Courier New, monospace';
    ctx.fillStyle = '#0F172A';
    ctx.fillText('=SUM(B2:D2)  |  =IF(E2>=F2, "SUFFICIENT", "LOW")', 50, 73);

    // Table coordinates
    const startX = 20;
    const startY = 100;
    const rowHeight = 44;
    const colWidths = [180, 110, 130, 110, 100, 100, 130];
    const headers = ['Item', 'Bridge', 'Engine Room', 'Crew Area', 'Minimum', 'TOTAL', 'STATUS'];

    // Header row
    ctx.fillStyle = '#0A2540';
    ctx.fillRect(startX, startY, colWidths.reduce((a, b) => a + b, 0), rowHeight);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px Arial, sans-serif';

    let curX = startX;
    headers.forEach((h, i) => {
      ctx.fillText(h, curX + 12, startY + 27);
      curX += colWidths[i];
    });

    // Rows
    data.forEach((row, rIdx) => {
      const y = startY + (rIdx + 1) * rowHeight;
      ctx.fillStyle = rIdx % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
      ctx.fillRect(startX, y, colWidths.reduce((a, b) => a + b, 0), rowHeight);

      // Cell border lines
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1;
      ctx.strokeRect(startX, y, colWidths.reduce((a, b) => a + b, 0), rowHeight);

      // Row values
      curX = startX;
      const values = [
        row.item,
        String(row.bridge),
        String(row.engineRoom),
        String(row.crewArea),
        String(row.minimum),
        String(row.total ?? (row.bridge + row.engineRoom + row.crewArea)),
        row.status || (row.total && row.total >= row.minimum ? 'SUFFICIENT' : 'LOW'),
      ];

      values.forEach((v, cIdx) => {
        // Vertical divider
        ctx.beginPath();
        ctx.moveTo(curX, y);
        ctx.lineTo(curX, y + rowHeight);
        ctx.stroke();

        ctx.font = cIdx === 0 ? '13px Arial, sans-serif' : cIdx >= 5 ? 'bold 13px Arial, sans-serif' : '13px Arial, sans-serif';
        if (cIdx === 6) {
          ctx.fillStyle = v === 'SUFFICIENT' ? '#047857' : '#B91C1C';
        } else if (cIdx === 5) {
          ctx.fillStyle = '#1D4ED8';
        } else {
          ctx.fillStyle = '#1E293B';
        }
        ctx.fillText(v, curX + 12, y + 27);
        curX += colWidths[cIdx];
      });
    });

    // Outer border
    ctx.strokeStyle = '#0A2540';
    ctx.lineWidth = 2;
    ctx.strokeRect(startX, startY, colWidths.reduce((a, b) => a + b, 0), (data.length + 1) * rowHeight);

    // Footer timestamp & CADET verification watermark
    ctx.fillStyle = '#64748B';
    ctx.font = '11px Arial, sans-serif';
    ctx.fillText(`M/V HCDC Voyager ICT Lab Exercise Record • Verified dynamic calculation • Date: ${new Date().toLocaleDateString()}`, startX, 390);

    const dataUrl = canvas.toDataURL('image/png');
    if (onCaptureScreenshot) {
      onCaptureScreenshot(dataUrl);
    }
  };

  return (
    <div className="border border-slate-200 rounded-md bg-white overflow-hidden shadow-2xs my-3 print:border-slate-300">
      {/* Spreadsheet Title Bar */}
      <div className="bg-slate-900 text-white px-3 py-2 flex flex-wrap items-center justify-between text-xs gap-2">
        <div className="flex items-center gap-2 font-mono">
          <Table className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-slate-100">
            {mode === 'activity3' ? 'Spreadsheet: Shipboard_Supply_Data.xlsx' : 'Spreadsheet Audit: Shipboard_Supply_Data_Checked.xlsx'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAutoCalculateAll}
            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded text-[11px] flex items-center gap-1 transition-colors print:hidden"
            title="Calculate TOTAL and STATUS columns using standard shipboard formulas"
          >
            <Calculator className="w-3.5 h-3.5" /> Auto-Apply Formulas
          </button>
          {onCaptureScreenshot && (
            <button
              type="button"
              onClick={handleGenerateTableImage}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded text-[11px] flex items-center gap-1 transition-colors print:hidden"
              title="Capture this table and attach to screenshot section below"
            >
              <Camera className="w-3.5 h-3.5" /> Attach As Screenshot Proof
            </button>
          )}
        </div>
      </div>

      {/* Formula Bar Simulation */}
      <div className="bg-slate-100 border-b border-slate-200 px-3 py-1.5 flex items-center gap-2 text-xs font-mono">
        <span className="font-bold text-slate-500 italic">fx</span>
        <span className="text-slate-400">|</span>
        <span className="text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px] flex-1">
          TOTAL = <code className="text-blue-700 font-bold">=SUM(Bridge:Crew Area)</code> &nbsp;|&nbsp; STATUS = <code className="text-emerald-700 font-bold">=IF(Total &gt;= Minimum, &quot;SUFFICIENT&quot;, &quot;LOW&quot;)</code>
        </span>
      </div>

      {/* Table grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-slate-800 text-white font-semibold">
              <th className="px-3 py-2 border-r border-slate-700">Item</th>
              <th className="px-3 py-2 border-r border-slate-700 text-right">Bridge</th>
              <th className="px-3 py-2 border-r border-slate-700 text-right">Engine Room</th>
              <th className="px-3 py-2 border-r border-slate-700 text-right">Crew Area</th>
              <th className="px-3 py-2 border-r border-slate-700 text-right">Minimum</th>
              <th className="px-3 py-2 border-r border-slate-700 text-right bg-blue-900/80">TOTAL (=SUM)</th>
              <th className="px-3 py-2 text-center bg-blue-900/90">STATUS (=IF)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.map((row, idx) => {
              const calcTotal = Number(row.bridge || 0) + Number(row.engineRoom || 0) + Number(row.crewArea || 0);
              const isLow = (row.total ?? calcTotal) < Number(row.minimum || 0);
              const hasBug = mode === 'activity4' && row.id === '2' && row.total === 20;

              return (
                <tr
                  key={row.id}
                  className={`hover:bg-slate-50 transition-colors ${
                    hasBug ? 'bg-amber-50/80' : idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'
                  }`}
                >
                  <td className="px-3 py-2 font-medium text-slate-800 border-r border-slate-200 flex items-center justify-between">
                    <span>{row.item}</span>
                    {hasBug && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-amber-200 text-amber-900 rounded font-semibold flex items-center gap-0.5">
                        <AlertCircle className="w-3 h-3" /> Error Found
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right border-r border-slate-200">
                    <input
                      type="number"
                      value={row.bridge}
                      onChange={(e) => handleCellChange(idx, 'bridge', Number(e.target.value))}
                      className="w-14 text-right bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-600 focus:outline-none px-1"
                    />
                  </td>
                  <td className="px-3 py-2 text-right border-r border-slate-200">
                    <input
                      type="number"
                      value={row.engineRoom}
                      onChange={(e) => handleCellChange(idx, 'engineRoom', Number(e.target.value))}
                      className="w-14 text-right bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-600 focus:outline-none px-1"
                    />
                  </td>
                  <td className="px-3 py-2 text-right border-r border-slate-200">
                    <input
                      type="number"
                      value={row.crewArea}
                      onChange={(e) => handleCellChange(idx, 'crewArea', Number(e.target.value))}
                      className="w-14 text-right bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-600 focus:outline-none px-1"
                    />
                  </td>
                  <td className="px-3 py-2 text-right border-r border-slate-200 font-medium text-slate-600">
                    <input
                      type="number"
                      value={row.minimum}
                      onChange={(e) => handleCellChange(idx, 'minimum', Number(e.target.value))}
                      className="w-14 text-right bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-600 focus:outline-none px-1 font-semibold"
                    />
                  </td>
                  <td className="px-3 py-2 text-right border-r border-slate-200 font-bold font-mono text-blue-800 bg-blue-50/40">
                    {row.total !== undefined ? row.total : calcTotal}
                  </td>
                  <td className="px-3 py-2 text-center font-bold">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded text-[11px] tracking-wider uppercase ${
                        isLow
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {row.status || (isLow ? 'LOW' : 'SUFFICIENT')}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Helper Footer notice */}
      <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-600 gap-2">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-blue-600" />
          <span>
            {mode === 'activity3'
              ? 'Columns Total & Status calculate dynamically using SUM and IF criteria.'
              : 'Audit Note: Check USB Drives row where formula had incomplete range sum.'}
          </span>
        </div>
        <span className="font-mono text-slate-500">M/V HCDC Voyager Equipment Inventory Record</span>
      </div>
    </div>
  );
};
