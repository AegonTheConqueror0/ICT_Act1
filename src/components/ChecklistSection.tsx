import React from 'react';
import { LabExerciseState } from '../types/lab';
import { CheckSquare, Square, Award, CheckCircle } from 'lucide-react';

interface ChecklistSectionProps {
  checklist: LabExerciseState['checklist'];
  onChange: (checklist: LabExerciseState['checklist']) => void;
}

export const ChecklistSection: React.FC<ChecklistSectionProps> = ({
  checklist,
  onChange,
}) => {
  const toggleItem = (key: keyof LabExerciseState['checklist']) => {
    onChange({
      ...checklist,
      [key]: !checklist[key],
    });
  };

  const checklistItems: { key: keyof LabExerciseState['checklist']; label: string }[] = [
    { key: 'mainFolderNamed', label: 'Main folder correctly named.' },
    { key: 'subfoldersContainFiles', label: 'Subfolders contain all required files.' },
    { key: 'dynamicFormulasUsed', label: 'Spreadsheets use dynamic formulas.' },
    { key: 'instructorErrorFixed', label: 'Instructor error identified & fixed.' },
    { key: 'screenshotsUntampered', label: 'Screenshots clear and untampered.' },
    { key: 'allAnswersFilled', label: 'All written answers filled out.' },
    { key: 'workstationClean', label: 'Computer workstation left clean.' },
  ];

  const completedCount = Object.values(checklist).filter(Boolean).length;
  const totalCount = checklistItems.length;
  const percent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="space-y-4">
      {/* 11. Performance Evaluation & Submission Checklist Header */}
      <div className="border-b-2 border-slate-900 pb-1">
        <h3 className="text-sm font-bold text-slate-900 tracking-wide uppercase">
          11. Performance Evaluation & Submission Checklist
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* Performance Rubric Table */}
        <div className="border border-slate-300 rounded-xs overflow-hidden bg-white">
          <div className="bg-[#0A2540] text-white px-3 py-2 font-bold flex items-center justify-between text-xs">
            <span>Performance Rubric</span>
            <span>100 Pts Total</span>
          </div>

          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 font-semibold text-slate-800">
                <th className="px-3 py-1.5 border-r border-slate-200">Criteria</th>
                <th className="px-3 py-1.5 text-right w-16">Pts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="px-3 py-1.5 text-slate-700 border-r border-slate-200">File Management & Organization</td>
                <td className="px-3 py-1.5 text-right font-mono font-medium text-slate-900">15</td>
              </tr>
              <tr>
                <td className="px-3 py-1.5 text-slate-700 border-r border-slate-200">Document Formatting</td>
                <td className="px-3 py-1.5 text-right font-mono font-medium text-slate-900">15</td>
              </tr>
              <tr>
                <td className="px-3 py-1.5 text-slate-700 border-r border-slate-200">Data Entry</td>
                <td className="px-3 py-1.5 text-right font-mono font-medium text-slate-900">15</td>
              </tr>
              <tr>
                <td className="px-3 py-1.5 text-slate-700 border-r border-slate-200">Spreadsheet Formula Usage</td>
                <td className="px-3 py-1.5 text-right font-mono font-medium text-slate-900">20</td>
              </tr>
              <tr>
                <td className="px-3 py-1.5 text-slate-700 border-r border-slate-200">Problem Troubleshooting</td>
                <td className="px-3 py-1.5 text-right font-mono font-medium text-slate-900">15</td>
              </tr>
              <tr>
                <td className="px-3 py-1.5 text-slate-700 border-r border-slate-200">Screenshot Documentation</td>
                <td className="px-3 py-1.5 text-right font-mono font-medium text-slate-900">10</td>
              </tr>
              <tr>
                <td className="px-3 py-1.5 text-slate-700 border-r border-slate-200">Workstation Responsibility</td>
                <td className="px-3 py-1.5 text-right font-mono font-medium text-slate-900">10</td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 border-t-2 border-slate-400 font-bold text-slate-900">
                <td className="px-3 py-2 border-r border-slate-300">TOTAL</td>
                <td className="px-3 py-2 text-right font-mono text-sm text-[#0A2540]">100</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Final Checklist Box */}
        <div className="border border-slate-300 rounded-xs overflow-hidden bg-white flex flex-col justify-between">
          <div>
            <div className="bg-[#0A2540] text-white px-3 py-2 font-bold flex items-center justify-between text-xs">
              <span>Final Checklist</span>
              <span className="text-[11px] font-normal text-sky-200">
                {completedCount}/{totalCount} completed ({percent}%)
              </span>
            </div>

            <div className="p-3 space-y-2">
              {checklistItems.map((item) => {
                const checked = checklist[item.key];
                return (
                  <label
                    key={item.key}
                    onClick={() => toggleItem(item.key)}
                    className={`flex items-start gap-2.5 p-1.5 rounded cursor-pointer transition-colors select-none ${
                      checked ? 'bg-blue-50/70 text-slate-900 font-medium' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="mt-0.5 text-[#0A2540]">
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-blue-700 fill-blue-100" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <span className="text-xs leading-tight">{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Checklist Progress Bar */}
          <div className="p-3 bg-slate-50 border-t border-slate-200">
            <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1">
              <span>Cadet Readiness Status</span>
              <span className="font-bold text-[#0A2540]">
                {percent === 100 ? 'All 7 Requirements Met' : `${7 - completedCount} pending`}
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  percent === 100 ? 'bg-emerald-600' : 'bg-blue-600'
                }`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Laboratory Principle Banner (Exact match to PDF) */}
      <div className="mt-6 border-t-2 border-slate-900 pt-4 text-center">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-1">
          LABORATORY PRINCIPLE
        </h4>
        <p className="text-xs italic text-slate-700 font-serif max-w-xl mx-auto">
          “Input information carefully. Process it correctly. Check your results. Present information clearly.”
        </p>
      </div>
    </div>
  );
};
