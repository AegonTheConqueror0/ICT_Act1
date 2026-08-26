import React, { useState, useEffect } from 'react';
import { 
  LabExerciseState, 
  INITIAL_LAB_STATE, 
  INITIAL_SPREADSHEET_DATA 
} from './types/lab';
import { LabHeader } from './components/LabHeader';
import { HeaderActions } from './components/HeaderActions';
import { InteractiveFolderBuilder } from './components/InteractiveFolderBuilder';
import { InteractiveObservationEditor } from './components/InteractiveObservationEditor';
import { InteractiveSpreadsheet } from './components/InteractiveSpreadsheet';
import { ScreenshotUploader } from './components/ScreenshotUploader';
import { ChecklistSection } from './components/ChecklistSection';
import { ImageViewModal } from './components/ImageViewModal';
import { AutoTextarea } from './components/AutoTextarea';
import { exportToPdf } from './utils/pdfGenerator';
import { Ship, ShieldCheck, Clock, CheckCircle2, Calculator, AlertTriangle, FileSpreadsheet } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'hcdc_ict_lab1_progress_v4';

export default function App() {
  const [labState, setLabState] = useState<LabExerciseState>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading saved lab state', e);
      }
    }
    return INITIAL_LAB_STATE;
  });

  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [zoomModal, setZoomModal] = useState<{
    isOpen: boolean;
    imageUrl: string;
    title: string;
  }>({
    isOpen: false,
    imageUrl: '',
    title: '',
  });

  // Auto-save debounced to localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(labState));
        const now = new Date();
        setLastSavedTime(
          now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        );
      } catch (err) {
        console.warn('LocalStorage auto-save warning (quota):', err);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [labState]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 4000);
  };

  // Student header updates
  const handleStudentChange = (newStudent: LabExerciseState['student']) => {
    setLabState((prev) => ({
      ...prev,
      student: newStudent,
    }));
  };

  // Text answers
  const handleAnswerChange = (key: keyof LabExerciseState['answers'], value: string) => {
    setLabState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [key]: value,
      },
    }));
  };

  // Screenshots
  const handleScreenshotChange = (key: keyof LabExerciseState['screenshots'], url: string) => {
    setLabState((prev) => ({
      ...prev,
      screenshots: {
        ...prev.screenshots,
        [key]: url,
      },
    }));
  };

  // Screenshot notes
  const handleScreenshotNoteChange = (key: keyof LabExerciseState['screenshotNotes'], note: string) => {
    setLabState((prev) => ({
      ...prev,
      screenshotNotes: {
        ...prev.screenshotNotes,
        [key]: note,
      },
    }));
  };

  // Calculate completion percentage
  const calculateCompletion = (): number => {
    let score = 0;
    const totalWeight = 100;

    // Student profile (15%)
    if (labState.student.name.trim()) score += 5;
    if (labState.student.section.trim()) score += 5;
    if (labState.student.instructor.trim()) score += 5;

    // Screenshots (35% -> 7% each)
    const ssKeys: (keyof LabExerciseState['screenshots'])[] = ['activity1', 'activity2', 'activity3', 'activity4', 'activity5'];
    ssKeys.forEach((k) => {
      if (labState.screenshots[k]) score += 7;
    });

    // Answers (20% -> 5% each)
    const ansKeys: (keyof LabExerciseState['answers'])[] = ['activity1', 'activity2', 'activity4', 'reflection'];
    ansKeys.forEach((k) => {
      if (labState.answers[k].trim()) score += 5;
    });

    // Checklist (30% -> ~4.2% each)
    const checklistValues = Object.values(labState.checklist);
    const checkedCount = checklistValues.filter(Boolean).length;
    score += Math.round((checkedCount / checklistValues.length) * 30);

    return Math.min(totalWeight, score);
  };

  // Export JSON backup
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(labState, null, 2));
    const downloadAnchor = document.createElement('a');
    const cadetName = labState.student.name ? labState.student.name.replace(/\s+/g, '_') : 'Cadet';
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `ICT_LAB1_${cadetName}_Output.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('JSON backup file downloaded successfully.');
  };

  // Import JSON backup
  const handleImportJSON = (imported: Partial<LabExerciseState>) => {
    setLabState((prev) => ({
      ...prev,
      ...imported,
    }));
    showToast('Loaded previous lab output successfully.');
  };

  // Sample data loader for demonstration / testing
  const handleFillSampleData = () => {
    setLabState({
      student: {
        name: 'Dela Cruz, Juan M.',
        date: new Date().toISOString().split('T')[0],
        section: 'BSMT 1-Alfa',
        instructor: 'Capt. E. Rojas / CME Faculty',
        course: 'ICT – Software Applications and Network Systems Used in Seagoing Ships',
        program: 'Bachelor of Science in Marine Transportation (BSMT)',
        duration: '3 Hours | Applications, Document Prep & Data Processing',
      },
      answers: {
        activity1: `1. Creating folders before beginning ensures all generated documents, raw datasets, and evidence files are organized in dedicated directories, preventing loss or accidental overwriting.\n2. Saving all files directly to the Desktop creates extreme visual clutter, slows system navigation, increases risk of accidental deletion, and hinders audit trails during ship inspections.\n3. Clear and meaningful folder/file names allow watch officers, chief mates, or relieving cadets to instantly locate specific vessel records without guessing contents or opening unnecessary files.`,
        activity2: `1. Appropriate filenames (e.g., ICT_Observation_DelaCruz) ensure clear versioning, prevent overwriting official ship logs, and facilitate rapid retrieval in maritime document management systems.\n2. Shipboard documents must follow standardized formatting and high readability so master officers, port state control (PSC), and relieving crew can verify vessel readiness and safety observations without ambiguity.`,
        activity4: `1. Located Error: In the raw instructor dataset, row 2 (USB Drives) calculated Total as 20 instead of 25 because the formula only added Bridge (8) and Engine Room (12), inadvertently omitting Crew Area (5). Consequently, the status displayed 'LOW' (20 <= 20) instead of 'SUFFICIENT' (25 >= 20).\n2. Verification: Corrected the dynamic formula to =SUM(B3:D3) across all inventory rows, re-summed 8 + 12 + 5 = 25, which exceeds the minimum threshold of 20, correctly updating status to SUFFICIENT.`,
        reflection: `1. Entering raw data is simply recording unformatted, standalone figures into cells. Processing data converts those raw numbers into actionable vessel intelligence using mathematical formulas (=SUM) and logical operators (=IF) to assess stock sufficiency.\n2. Submitting unchecked or erroneous records in a real shipboard scenario can cause critical spare shortages mid-voyage, failed Port State Control (PSC) audits, compromised navigational safety, or inaccurate master log submissions during maritime operations.`,
      },
      screenshots: {
        ...labState.screenshots,
      },
      screenshotNotes: {
        activity1: 'Main directory and 3 subfolders (DOCUMENT, DATA, SCREENSHOTS) verified.',
        activity2: 'Observation report saved inside DOCUMENT directory with standardized filename.',
        activity3: 'Dynamic SUM and IF formulas applied across all 5 inventory categories.',
        activity4: 'USB Drives total corrected from 20 to 25 and status updated to SUFFICIENT.',
        activity5: 'Final directory tree audited according to exact submission structure.',
      },
      observationReport: {
        vesselName: 'M/V HCDC VOYAGER',
        cadetName: 'Dela Cruz, Juan M.',
        position: 'Cadet',
        location: 'Bridge',
        observationText: 'Workstation hardware is secure and functional. Monitor display is clear with no flickering. Keyboard, mouse, and LAN connectivity are verified operational prior to watch departure.',
        filename: 'ICT_Observation_DelaCruz',
      },
      activity3Table: JSON.parse(JSON.stringify(INITIAL_SPREADSHEET_DATA)),
      activity4Table: JSON.parse(JSON.stringify(INITIAL_SPREADSHEET_DATA)),
      checklist: {
        mainFolderNamed: true,
        subfoldersContainFiles: true,
        dynamicFormulasUsed: true,
        instructorErrorFixed: true,
        screenshotsUntampered: true,
        allAnswersFilled: true,
        workstationClean: true,
      },
    });
    showToast('Sample answers and demonstration data loaded.');
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to clear all entered data and reset this laboratory sheet?')) {
      setLabState(INITIAL_LAB_STATE);
      try {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
      } catch (e) {
        console.error(e);
      }
      showToast('Form reset to initial blank state.');
    }
  };

  const openZoom = (imageUrl: string, title: string) => {
    setZoomModal({
      isOpen: true,
      imageUrl,
      title,
    });
  };

  const handleSaveManual = async () => {
    try {
      setIsGeneratingPdf(true);
      showToast('Preparing and rendering 6-page high-resolution PDF...');
      
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(labState));
      } catch (err) {
        console.warn('LocalStorage save skipped during PDF export:', err);
      }
      
      await exportToPdf({
        studentName: labState.student.name,
        onProgress: (status) => {
          showToast(status);
        },
      });

      showToast('Output saved and PDF downloaded successfully.');
    } catch (err) {
      console.error('PDF export issue encountered:', err);
      showToast('Direct PDF export encountered an error. Opening print preview...');
      window.print();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 py-0 sm:py-6 px-0 sm:px-4 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0A2540] text-white px-4 py-2.5 rounded shadow-xl border border-blue-400 flex items-center gap-2 text-xs font-medium animate-in fade-in slide-in-from-bottom-2 duration-200 print:hidden">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Interactive Toolbar */}
      <HeaderActions
        lastSavedTime={lastSavedTime}
        isGeneratingPdf={isGeneratingPdf}
        onSaveManual={handleSaveManual}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        onFillSampleData={handleFillSampleData}
        onReset={handleReset}
        completionRate={calculateCompletion()}
      />

      {/* Main Printable Document Canvas */}
      <main className="lab-paper bg-white p-6 sm:p-10 my-0 sm:my-4 rounded-xs shadow-xl text-slate-900 font-sans text-xs leading-normal">
        
        {/* ========================================================================= */}
        {/* PAGE 1: Laboratory Overview, Objectives, Shipboard Scenario & Safety     */}
        {/* ========================================================================= */}
        <div className="lab-page-container print-page-break mb-10 pb-6 border-b border-slate-200 print:border-none print:mb-0 print:pb-0">
          <LabHeader student={labState.student} onChange={handleStudentChange} />

          {/* Section 1: Laboratory Overview */}
          <section className="mb-5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-300 pb-1 mb-2">
              1. Laboratory Overview
            </h3>
            <p className="text-xs text-slate-800 leading-relaxed mb-3 text-justify">
              This laboratory exercise introduces students to the basic use of computer applications and information processing in a practical setting. Tasks follow a shipboard context to demonstrate how basic computer skills are applied when preparing, organizing, and processing vessel records.
            </p>

            {/* Instruction Protocol Box */}
            <div className="border border-blue-900/30 bg-blue-50/60 p-3 rounded-xs text-center">
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1.5">
                Instruction Protocol: This is a hands-on laboratory exercise.
              </span>
              <div className="font-bold text-xs text-[#0A2540] tracking-wider uppercase flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <span>FOLLOW STEPS</span>
                <span>→</span>
                <span>PERFORM TASK</span>
                <span>→</span>
                <span>CHECK WORK</span>
                <span>→</span>
                <span>TAKE SCREENSHOT</span>
                <span>→</span>
                <span>ANSWER QUESTIONS</span>
              </div>
            </div>
          </section>

          {/* Section 2: Learning Objectives */}
          <section className="mb-5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-300 pb-1 mb-2">
              2. Learning Objectives
            </h3>
            <p className="text-xs text-slate-800 mb-1.5 font-medium">
              At the end of this exercise, students should be able to:
            </p>
            <ol className="list-decimal list-inside space-y-1 text-xs text-slate-800 pl-1">
              <li>Demonstrate proper basic operation and handling of a computer workstation.</li>
              <li>Create and organize digital files and folders using standardized naming conventions.</li>
              <li>Use a word processor to format and prepare a shipboard observation report.</li>
              <li>Enter, organize, and process basic supply data using dynamic spreadsheet formulas.</li>
              <li>Identify and correct simple data errors in an existing digital record.</li>
              <li>Demonstrate responsible and organized handling of workstation hardware and files.</li>
            </ol>
          </section>

          {/* Section 3: Shipboard Context & Safety Rules */}
          <section className="mb-5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-300 pb-1 mb-2">
              3. Shipboard Context & Safety Rules
            </h3>

            {/* Shipboard Scenario Box */}
            <div className="border border-[#0A2540] rounded-xs mb-3 overflow-hidden bg-white">
              <div className="bg-[#0A2540] text-white px-3 py-1.5 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Ship className="w-3.5 h-3.5 text-sky-400" />
                <span>SHIPBOARD SCENARIO</span>
              </div>
              <p className="p-3 text-xs text-slate-800 leading-relaxed text-justify">
                You are a cadet assigned to assist with basic administrative tasks aboard the <strong className="font-semibold text-slate-950">M/V HCDC Voyager</strong>. You are tasked with creating, processing, verifying, and submitting an organized digital supply record for shipboard equipment.
              </p>
            </div>

            {/* Safety Reminder Box */}
            <div className="border border-amber-600 rounded-xs overflow-hidden bg-white">
              <div className="bg-[#C2410C] text-white px-3 py-1.5 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-200" />
                <span>SAFETY REMINDER</span>
              </div>
              <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-800">
                <div className="space-y-1.5">
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-amber-800">1.</span>
                    <span>Keep food/drinks away from computers.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-amber-800">2.</span>
                    <span>Do not unplug cables or open units.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-amber-800">3.</span>
                    <span>Do not install software/change settings.</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-amber-800">4.</span>
                    <span>Do not delete other users’ files.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-amber-800">5.</span>
                    <span>Save your work regularly.</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-amber-800">6.</span>
                    <span>Report hardware issues immediately.</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Page 1 Footer */}
          <div className="border-t border-slate-300 pt-2.5 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>ICT Lab 1 • Maritime Information Systems</span>
            <span>Page 1 of 6</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 2: Time Plan & Activity 1                                            */}
        {/* ========================================================================= */}
        <div className="lab-page-container print-page-break mb-10 pb-6 border-b border-slate-200 print:border-none print:mb-0 print:pb-0">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-slate-900 pb-1 mb-3">
            <span className="tracking-wide">ICT – Software Applications & Network Systems</span>
            <span className="tracking-wide">BSMT</span>
          </div>

          {/* Section 4: Laboratory Time Plan */}
          <section className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-300 pb-1 mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#0A2540]" />
              <span>4. Laboratory Time Plan</span>
            </h3>

            <div className="border border-slate-300 rounded-xs overflow-hidden">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 font-bold text-slate-900">
                    <th className="px-3 py-1.5 border-r border-slate-300 w-32">Time</th>
                    <th className="px-3 py-1.5 border-r border-slate-300">Activity</th>
                    <th className="px-3 py-1.5">Target Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-3 py-1.5 font-mono text-slate-700 border-r border-slate-200">000–015 min</td>
                    <td className="px-3 py-1.5 text-slate-800 border-r border-slate-200">Briefing and workstation familiarization</td>
                    <td className="px-3 py-1.5 text-slate-700">Workstation readiness</td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="px-3 py-1.5 font-mono text-slate-700 border-r border-slate-200">015–040 min</td>
                    <td className="px-3 py-1.5 text-slate-800 border-r border-slate-200 font-medium">Activity 1: Workstation & File Familiarization</td>
                    <td className="px-3 py-1.5 text-slate-700">Folder structure setup</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-1.5 font-mono text-slate-700 border-r border-slate-200">040–075 min</td>
                    <td className="px-3 py-1.5 text-slate-800 border-r border-slate-200 font-medium">Activity 2: Shipboard Document Preparation</td>
                    <td className="px-3 py-1.5 text-slate-700">Formatted observation report</td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="px-3 py-1.5 font-mono text-slate-700 border-r border-slate-200">075–125 min</td>
                    <td className="px-3 py-1.5 text-slate-800 border-r border-slate-200 font-medium">Activity 3: Basic Data Processing</td>
                    <td className="px-3 py-1.5 text-slate-700">Calculated spreadsheet</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-1.5 font-mono text-slate-700 border-r border-slate-200">125–150 min</td>
                    <td className="px-3 py-1.5 text-slate-800 border-r border-slate-200 font-medium">Activity 4: Find and Correct the Problem</td>
                    <td className="px-3 py-1.5 text-slate-700">Error-corrected dataset</td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="px-3 py-1.5 font-mono text-slate-700 border-r border-slate-200">150–170 min</td>
                    <td className="px-3 py-1.5 text-slate-800 border-r border-slate-200 font-medium">Activity 5: Final Organization & Verification</td>
                    <td className="px-3 py-1.5 text-slate-700">Verified file directory</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-1.5 font-mono text-slate-700 border-r border-slate-200">170–180 min</td>
                    <td className="px-3 py-1.5 text-slate-800 border-r border-slate-200">Submission & Return Demonstration</td>
                    <td className="px-3 py-1.5 text-slate-700">Final check & evaluation</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 5: Activity 1 – Workstation and File Familiarization */}
          <section className="mb-4">
            <div className="border-b-2 border-slate-900 pb-1 mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                5. Activity 1 – Workstation and File Familiarization
              </h3>
              <span className="text-[11px] font-semibold text-slate-600">Time Allotment: 25 Minutes</span>
            </div>

            {/* 5.1 Procedure */}
            <div className="mb-2">
              <h4 className="text-xs font-bold text-slate-900 mb-1">5.1 Procedure</h4>
              <ol className="list-decimal list-inside space-y-1 text-xs text-slate-800 pl-1">
                <li>Open File Explorer and navigate to the Desktop.</li>
                <li>Create a main folder named: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-[#0A2540]">ICT_LAB1_Lastname_Firstname</code></li>
                <li>Inside the main folder, create three subfolders: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-[#0A2540]">DOCUMENT</code>, <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-[#0A2540]">DATA</code>, and <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-[#0A2540]">SCREENSHOTS</code></li>
                <li>Verify folder names for proper spelling and take a screenshot.</li>
              </ol>
            </div>

            {/* Interactive Folder Simulator */}
            <div className="print:hidden">
              <InteractiveFolderBuilder
                mode="activity1"
                studentName={labState.student.name}
                onCaptureScreenshot={(url) => handleScreenshotChange('activity1', url)}
              />
            </div>

            {/* 5.2 Screenshot 1 – Folder Structure */}
            <div className="mb-3">
              <h4 className="text-xs font-bold text-slate-900 mb-1">5.2 Screenshot 1 – Folder Structure</h4>
              <ScreenshotUploader
                id="screenshot-act1"
                title="Screenshot 1 – Folder Structure"
                value={labState.screenshots.activity1}
                onChange={(url) => handleScreenshotChange('activity1', url)}
                onOpenZoom={openZoom}
                noteValue={labState.screenshotNotes.activity1}
                onNoteChange={(note) => handleScreenshotNoteChange('activity1', note)}
              />
            </div>

            {/* 5.3 Think About It */}
            <div>
              <h4 className="text-xs font-bold text-slate-900 mb-1">5.3 Think About It</h4>
              <ol className="list-decimal list-inside space-y-0.5 text-xs text-slate-800 mb-1.5 pl-1">
                <li>Why is it useful to create folders before beginning a computer-based task?</li>
                <li>What problem might occur if all files are saved directly on the Desktop?</li>
                <li>Why should file and folder names be clear and meaningful?</li>
              </ol>

              <div>
                <label className="block text-xs font-bold text-slate-900 mb-1">Answer:</label>
                <AutoTextarea
                  minRows={3}
                  value={labState.answers.activity1}
                  onChange={(e) => handleAnswerChange('activity1', e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Page 2 Footer */}
          <div className="border-t border-slate-300 pt-2.5 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>ICT Lab 1 • Maritime Information Systems</span>
            <span>Page 2 of 6</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 3: Activity 2 – Preparing a Shipboard Document                       */}
        {/* ========================================================================= */}
        <div className="lab-page-container print-page-break mb-10 pb-6 border-b border-slate-200 print:border-none print:mb-0 print:pb-0">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-slate-900 pb-1 mb-3">
            <span className="tracking-wide">ICT – Software Applications & Network Systems</span>
            <span className="tracking-wide">BSMT</span>
          </div>

          {/* Section 6: Activity 2 – Preparing a Shipboard Document */}
          <section className="mb-4">
            <div className="border-b-2 border-slate-900 pb-1 mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                6. Activity 2 – Preparing a Shipboard Document
              </h3>
              <span className="text-[11px] font-semibold text-slate-600">Time Allotment: 35 Minutes</span>
            </div>

            {/* 6.1 Procedure */}
            <div className="mb-2.5">
              <h4 className="text-xs font-bold text-slate-900 mb-1">6.1 Procedure</h4>
              <ol className="list-decimal list-inside space-y-1 text-xs text-slate-800 pl-1">
                <li>
                  Open a word processor and type the following header structure:
                  <div className="my-1.5 p-2 bg-slate-100 rounded border border-slate-200 font-mono text-[11px] text-slate-900 leading-relaxed">
                    <p className="font-bold text-[#0A2540]">M/V HCDC VOYAGER - BASIC ICT OBSERVATION REPORT</p>
                    <p>Name: [Your Name] &nbsp;|&nbsp; Position: Cadet &nbsp;|&nbsp; Location: [Bridge/Engine/Crew/Master]</p>
                    <p>Observation: [Write 2-3 sentences describing workstation condition]</p>
                  </div>
                </li>
                <li>Format headings clearly and save inside <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-[#0A2540]">DOCUMENT</code> as: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-[#0A2540]">ICT_Observation_Lastname</code></li>
                <li>Close, reopen to verify changes, and capture a screenshot.</li>
              </ol>
            </div>

            {/* Interactive Document Editor */}
            <div className="print:hidden">
              <InteractiveObservationEditor
                data={labState.observationReport}
                studentName={labState.student.name}
                onChange={(report) => setLabState((prev) => ({ ...prev, observationReport: report }))}
                onCaptureScreenshot={(url) => handleScreenshotChange('activity2', url)}
              />
            </div>

            {/* 6.2 Screenshot 2 – Completed Document */}
            <div className="mb-3">
              <h4 className="text-xs font-bold text-slate-900 mb-1">6.2 Screenshot 2 – Completed Document</h4>
              <ScreenshotUploader
                id="screenshot-act2"
                title="Screenshot 2 – Completed Document"
                value={labState.screenshots.activity2}
                onChange={(url) => handleScreenshotChange('activity2', url)}
                onOpenZoom={openZoom}
                noteValue={labState.screenshotNotes.activity2}
                onNoteChange={(note) => handleScreenshotNoteChange('activity2', note)}
              />
            </div>

            {/* 6.3 Think About It */}
            <div>
              <h4 className="text-xs font-bold text-slate-900 mb-1">6.3 Think About It</h4>
              <ol className="list-decimal list-inside space-y-0.5 text-xs text-slate-800 mb-1.5 pl-1">
                <li>Why is saving a document with an appropriate filename important?</li>
                <li>Why should a shipboard document be easy for another person to read?</li>
              </ol>
              <div>
                <label className="block text-xs font-bold text-slate-900 mb-1">Answer:</label>
                <AutoTextarea
                  minRows={3}
                  value={labState.answers.activity2}
                  onChange={(e) => handleAnswerChange('activity2', e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Page 3 Footer */}
          <div className="border-t border-slate-300 pt-2.5 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>ICT Lab 1 • Maritime Information Systems</span>
            <span>Page 3 of 6</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 4: Activity 3 – Basic Data Processing                                */}
        {/* ========================================================================= */}
        <div className="lab-page-container print-page-break mb-10 pb-6 border-b border-slate-200 print:border-none print:mb-0 print:pb-0">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-slate-900 pb-1 mb-3">
            <span className="tracking-wide">ICT – Software Applications & Network Systems</span>
            <span className="tracking-wide">BSMT</span>
          </div>

          {/* Section 7: Activity 3 – Basic Data Processing */}
          <section className="mb-4">
            <div className="border-b-2 border-slate-900 pb-1 mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-[#0A2540]" />
                <span>7. Activity 3 – Basic Data Processing</span>
              </h3>
              <span className="text-[11px] font-semibold text-slate-600">Time Allotment: 50 Minutes</span>
            </div>

            {/* 7.1 Procedure */}
            <div className="mb-2">
              <h4 className="text-xs font-bold text-slate-900 mb-1">7.1 Procedure & Requirements</h4>
              <ol className="list-decimal list-inside space-y-1 text-xs text-slate-800 pl-1">
                <li>Open a spreadsheet application and save a blank file in <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-[#0A2540]">DATA</code> as: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-[#0A2540]">Shipboard_Supply_Data</code></li>
                <li>Input the raw inventory dataset into your spreadsheet table:</li>
              </ol>

              {/* Raw dataset reference table */}
              <div className="my-2 border border-slate-300 rounded-xs overflow-hidden max-w-lg">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-300 font-bold text-slate-900">
                      <th className="px-3 py-1 border-r border-slate-300">Item Description</th>
                      <th className="px-3 py-1 border-r border-slate-300 text-right">Bridge</th>
                      <th className="px-3 py-1 border-r border-slate-300 text-right">Engine Room</th>
                      <th className="px-3 py-1 border-r border-slate-300 text-right">Crew Area</th>
                      <th className="px-3 py-1 text-right">Min Required</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="px-3 py-1 font-medium border-r border-slate-200">Printer Paper (Reams)</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">15</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">20</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">10</td>
                      <td className="px-3 py-1 text-right font-medium">30</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-1 font-medium border-r border-slate-200">USB Flash Drives</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">8</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">12</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">5</td>
                      <td className="px-3 py-1 text-right font-medium">20</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-1 font-medium border-r border-slate-200">Optical Mouse</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">4</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">6</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">3</td>
                      <td className="px-3 py-1 text-right font-medium">8</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-1 font-medium border-r border-slate-200">USB Keyboard</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">3</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">4</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">2</td>
                      <td className="px-3 py-1 text-right font-medium">5</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-1 font-medium border-r border-slate-200">LAN Cable (Meters)</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">10</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">15</td>
                      <td className="px-3 py-1 text-right border-r border-slate-200">8</td>
                      <td className="px-3 py-1 text-right font-medium">20</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <ol start={3} className="list-decimal list-inside space-y-1 text-xs text-slate-800 pl-1 mt-1">
                <li>Calculate <strong className="font-semibold text-slate-900">TOTAL</strong> using the dynamic formula: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-[#0A2540]">=SUM(Bridge:Crew Area)</code></li>
                <li>Calculate <strong className="font-semibold text-slate-900">STATUS</strong> displaying <strong className="font-semibold text-emerald-800">SUFFICIENT</strong> (if Total ≥ Min Required) or <strong className="font-semibold text-rose-800">LOW</strong>.</li>
              </ol>
            </div>

            {/* Interactive Spreadsheet Calculator */}
            <div className="print:hidden">
              <InteractiveSpreadsheet
                mode="activity3"
                data={labState.activity3Table}
                onChange={(newData) => setLabState((prev) => ({ ...prev, activity3Table: newData }))}
                onCaptureScreenshot={(url) => handleScreenshotChange('activity3', url)}
              />
            </div>

            {/* 7.2 Screenshot 3 – Processed Data */}
            <div className="mb-2">
              <h4 className="text-xs font-bold text-slate-900 mb-1">7.2 Screenshot 3 – Processed Data</h4>
              <ScreenshotUploader
                id="screenshot-act3"
                title="Screenshot 3 – Processed Data"
                value={labState.screenshots.activity3}
                onChange={(url) => handleScreenshotChange('activity3', url)}
                onOpenZoom={openZoom}
                noteValue={labState.screenshotNotes.activity3}
                onNoteChange={(note) => handleScreenshotNoteChange('activity3', note)}
              />
            </div>
          </section>

          {/* Page 4 Footer */}
          <div className="border-t border-slate-300 pt-2.5 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>ICT Lab 1 • Maritime Information Systems</span>
            <span>Page 4 of 6</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 5: Activity 4 – Find and Correct the Problem                         */}
        {/* ========================================================================= */}
        <div className="lab-page-container print-page-break mb-10 pb-6 border-b border-slate-200 print:border-none print:mb-0 print:pb-0">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-slate-900 pb-1 mb-3">
            <span className="tracking-wide">ICT – Software Applications & Network Systems</span>
            <span className="tracking-wide">BSMT</span>
          </div>

          {/* Section 8: Activity 4 – Find and Correct the Problem */}
          <section className="mb-4">
            <div className="border-b-2 border-slate-900 pb-1 mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>8. Activity 4 – Find and Correct the Problem</span>
              </h3>
              <span className="text-[11px] font-semibold text-slate-600">Time Allotment: 25 Minutes</span>
            </div>

            {/* 8.1 Procedure */}
            <div className="mb-2">
              <h4 className="text-xs font-bold text-slate-900 mb-1">8.1 Procedure</h4>
              <ol className="list-decimal list-inside space-y-1 text-xs text-slate-800 pl-1">
                <li>Open the instructor-provided file containing pre-set formula errors.</li>
                <li>Locate incorrect formulas, correct them, and re-verify calculations across all rows.</li>
                <li>Save fixed spreadsheet as: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-[#0A2540]">Shipboard_Supply_Data_Checked</code></li>
              </ol>
            </div>

            {/* Interactive Error-Correction Sandbox */}
            <div className="print:hidden">
              <InteractiveSpreadsheet
                mode="activity4"
                data={labState.activity4Table}
                onChange={(newData) => setLabState((prev) => ({ ...prev, activity4Table: newData }))}
                onCaptureScreenshot={(url) => handleScreenshotChange('activity4', url)}
              />
            </div>

            {/* 8.2 Screenshot 4 – Corrected Data */}
            <div className="mb-3">
              <h4 className="text-xs font-bold text-slate-900 mb-1">8.2 Screenshot 4 – Corrected Data</h4>
              <ScreenshotUploader
                id="screenshot-act4"
                title="Screenshot 4 – Corrected Data"
                value={labState.screenshots.activity4}
                onChange={(url) => handleScreenshotChange('activity4', url)}
                onOpenZoom={openZoom}
                noteValue={labState.screenshotNotes.activity4}
                onNoteChange={(note) => handleScreenshotNoteChange('activity4', note)}
              />
            </div>

            {/* 8.3 Problem-Solving Analysis */}
            <div>
              <h4 className="text-xs font-bold text-slate-900 mb-1">8.3 Problem-Solving Analysis</h4>
              <ol className="list-decimal list-inside space-y-0.5 text-xs text-slate-800 mb-1.5 pl-1">
                <li>What error did you locate and what was its root cause?</li>
                <li>How did you verify that your corrected output was accurate?</li>
              </ol>
              <div>
                <label className="block text-xs font-bold text-slate-900 mb-1">Answer:</label>
                <AutoTextarea
                  minRows={3}
                  value={labState.answers.activity4}
                  onChange={(e) => handleAnswerChange('activity4', e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Page 5 Footer */}
          <div className="border-t border-slate-300 pt-2.5 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>ICT Lab 1 • Maritime Information Systems</span>
            <span>Page 5 of 6</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 6: Activity 5, Reflection & Performance Evaluation Rubric            */}
        {/* ========================================================================= */}
        <div className="lab-page-container mb-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-slate-900 pb-1 mb-3">
            <span className="tracking-wide">ICT – Software Applications & Network Systems</span>
            <span className="tracking-wide">BSMT</span>
          </div>

          {/* Section 9: Activity 5 – Final Organization and Verification */}
          <section className="mb-4">
            <div className="border-b-2 border-slate-900 pb-1 mb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                9. Activity 5 – Final Organization and Verification
              </h3>
              <span className="text-[11px] font-semibold text-slate-600">Time Allotment: 20 Minutes</span>
            </div>

            {/* 9.1 Directory Structure Check */}
            <div className="mb-2">
              <h4 className="text-xs font-bold text-slate-900 mb-1">9.1 Directory Structure Check</h4>
              {/* Exact Tree Block */}
              <div className="bg-slate-100 border border-slate-300 rounded p-2.5 font-mono text-[11px] text-slate-900 leading-normal">
                <p className="font-bold text-[#0A2540]">ICT_LAB1_Lastname_Firstname/</p>
                <div className="pl-3 pt-1 space-y-1">
                  <p><span className="font-bold text-slate-800">├── DOCUMENT/</span> ICT_Observation_Lastname</p>
                  <p><span className="font-bold text-slate-800">├── DATA/</span> Shipboard_Supply_Data, Shipboard_Supply_Data_Checked</p>
                  <p><span className="font-bold text-slate-800">└── SCREENSHOTS/</span> [Screenshot Image Files 1–5]</p>
                </div>
              </div>
            </div>

            {/* Interactive Final Directory Validator */}
            <div className="print:hidden">
              <InteractiveFolderBuilder
                mode="activity5"
                studentName={labState.student.name}
                onCaptureScreenshot={(url) => handleScreenshotChange('activity5', url)}
              />
            </div>

            {/* 9.2 Screenshot 5 – Final Folder Verification */}
            <div className="mb-3">
              <h4 className="text-xs font-bold text-slate-900 mb-1">9.2 Screenshot 5 – Final Folder Verification</h4>
              <ScreenshotUploader
                id="screenshot-act5"
                title="Screenshot 5 – Final Folder Verification"
                value={labState.screenshots.activity5}
                onChange={(url) => handleScreenshotChange('activity5', url)}
                onOpenZoom={openZoom}
                noteValue={labState.screenshotNotes.activity5}
                onNoteChange={(note) => handleScreenshotNoteChange('activity5', note)}
              />
            </div>
          </section>

          {/* Section 10: Laboratory Reflection */}
          <section className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b-2 border-slate-900 pb-1 mb-1.5">
              10. Laboratory Reflection
            </h3>
            <ol className="list-decimal list-inside space-y-0.5 text-xs text-slate-800 mb-1.5 pl-1">
              <li>What is the core difference between entering raw data and processing data?</li>
              <li>In an actual shipboard scenario, what operational risks arise from submitting incorrect records?</li>
            </ol>

            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1">Answer:</label>
              <AutoTextarea
                minRows={2}
                value={labState.answers.reflection}
                onChange={(e) => handleAnswerChange('reflection', e.target.value)}
              />
            </div>
          </section>

          {/* Section 11: Performance Evaluation & Submission Checklist */}
          <section className="mb-3">
            <ChecklistSection
              checklist={labState.checklist}
              onChange={(newChecklist) => setLabState((prev) => ({ ...prev, checklist: newChecklist }))}
            />
          </section>

          {/* Page 6 Footer */}
          <div className="border-t border-slate-300 pt-2.5 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>ICT Lab 1 • Maritime Information Systems</span>
            <span>Page 6 of 6</span>
          </div>
        </div>

      </main>

      {/* High-Resolution Screenshot Zoom Modal */}
      {zoomModal.isOpen && (
        <ImageViewModal
          imageUrl={zoomModal.imageUrl}
          title={zoomModal.title}
          onClose={() => setZoomModal({ isOpen: false, imageUrl: '', title: '' })}
        />
      )}
    </div>
  );
}
