import React from 'react';
import { StudentInfo } from '../types/lab';
import { Anchor, Ship } from 'lucide-react';

interface LabHeaderProps {
  student: StudentInfo;
  onChange: (student: StudentInfo) => void;
}

export const LabHeader: React.FC<LabHeaderProps> = ({ student, onChange }) => {
  const handleChange = (field: keyof StudentInfo, value: string) => {
    onChange({
      ...student,
      [field]: value,
    });
  };

  return (
    <header className="mb-6">
      {/* Top micro-bar */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-slate-900 pb-1 mb-3">
        <span className="tracking-wide">ICT – Software Applications & Network Systems</span>
        <span className="tracking-wide">BSMT</span>
      </div>

      {/* Main Institution Banner (Exact match to PDF dark navy banner) */}
      <div className="bg-[#0A2540] text-white text-center py-4 px-3 rounded-xs shadow-xs border border-[#0A2540]">
        <div className="flex items-center justify-center gap-2 mb-0.5">
          <Anchor className="w-5 h-5 text-sky-400" />
          <h1 className="text-base sm:text-lg font-bold tracking-wider uppercase font-serif">
            HOLY CROSS OF DAVAO COLLEGE
          </h1>
          <Ship className="w-5 h-5 text-sky-400" />
        </div>
        <p className="text-xs font-semibold tracking-widest text-slate-300 uppercase mb-2">
          COLLEGE OF MARITIME EDUCATION
        </p>

        <div className="bg-white/10 py-1.5 px-3 rounded-xs mx-auto max-w-xl">
          <h2 className="text-sm sm:text-base font-bold tracking-wide text-white uppercase">
            LABORATORY EXERCISE 1
          </h2>
          <p className="text-xs text-slate-200 font-medium">
            Computer Familiarization, Document Preparation, and Basic Data Processing
          </p>
        </div>
      </div>

      {/* Student Meta Inputs Box (Exact match to PDF form fields) */}
      <div className="border border-slate-300 rounded-xs mt-3 p-3 bg-white space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-xs">
          {/* Name */}
          <div className="flex items-baseline gap-2">
            <label className="font-bold text-slate-900 whitespace-nowrap min-w-[70px]">Name:</label>
            <input
              type="text"
              value={student.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="flex-1 border-b border-slate-400 bg-transparent px-1.5 py-0.5 text-xs text-slate-900 font-medium focus:border-[#0A2540] focus:outline-none"
            />
          </div>

          {/* Date */}
          <div className="flex items-baseline gap-2">
            <label className="font-bold text-slate-900 whitespace-nowrap min-w-[70px]">Date:</label>
            <input
              type="date"
              value={student.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="flex-1 border-b border-slate-400 bg-transparent px-1.5 py-0.5 text-xs text-slate-900 focus:border-[#0A2540] focus:outline-none"
            />
          </div>

          {/* Section */}
          <div className="flex items-baseline gap-2">
            <label className="font-bold text-slate-900 whitespace-nowrap min-w-[70px]">Section:</label>
            <input
              type="text"
              value={student.section}
              onChange={(e) => handleChange('section', e.target.value)}
              className="flex-1 border-b border-slate-400 bg-transparent px-1.5 py-0.5 text-xs text-slate-900 font-medium focus:border-[#0A2540] focus:outline-none"
            />
          </div>

          {/* Instructor */}
          <div className="flex items-baseline gap-2">
            <label className="font-bold text-slate-900 whitespace-nowrap min-w-[70px]">Instructor:</label>
            <input
              type="text"
              value={student.instructor}
              onChange={(e) => handleChange('instructor', e.target.value)}
              className="flex-1 border-b border-slate-400 bg-transparent px-1.5 py-0.5 text-xs text-slate-900 font-medium focus:border-[#0A2540] focus:outline-none"
            />
          </div>
        </div>

        {/* Academic Course Metadata Table */}
        <div className="border-t border-slate-200 pt-2 grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px] text-slate-700">
          <div>
            <span className="font-bold text-slate-900">Course: </span>
            <span>{student.course}</span>
          </div>
          <div>
            <span className="font-bold text-slate-900">Program: </span>
            <span>{student.program}</span>
          </div>
          <div>
            <span className="font-bold text-slate-900">Duration / Focus: </span>
            <span>{student.duration}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
