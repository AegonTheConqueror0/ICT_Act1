export interface StudentInfo {
  name: string;
  date: string;
  section: string;
  instructor: string;
  course: string;
  program: string;
  duration: string;
}

export interface ThinkAboutItActivity1 {
  q1: string; // Why is it useful to create folders before beginning a computer-based task?
  q2: string; // What problem might occur if all files are saved directly on the Desktop?
  q3: string; // Why should file and folder names be clear and meaningful?
  combinedAnswer?: string;
}

export interface ThinkAboutItActivity2 {
  q1: string; // Why is saving a document with an appropriate filename important?
  q2: string; // Why should a shipboard document be easy for another person to read?
  combinedAnswer?: string;
}

export interface ProblemSolvingActivity4 {
  q1: string; // What error did you locate and what was its root cause (e.g., bad formula or input)?
  q2: string; // How did you verify that your corrected output was accurate?
  combinedAnswer?: string;
}

export interface ReflectionSection10 {
  q1: string; // What is the core practical difference between entering raw data and processing data?
  q2: string; // In an actual shipboard scenario, what operational risks arise from submitting unchecked or incorrect records?
  combinedAnswer?: string;
}

export interface SpreadsheetRow {
  id: string;
  item: string;
  bridge: number;
  engineRoom: number;
  crewArea: number;
  minimum: number;
  totalFormula?: string;
  statusFormula?: string;
  total?: number;
  status?: 'SUFFICIENT' | 'LOW' | '';
}

export interface ObservationReportData {
  vesselName: string;
  cadetName: string;
  position: string;
  location: string;
  observationText: string;
  filename: string;
}

export interface LabExerciseState {
  student: StudentInfo;
  
  // Screenshots (Base64 or Object URL)
  screenshots: {
    activity1: string; // Folder Structure
    activity2: string; // Completed Document
    activity3: string; // Processed Data
    activity4: string; // Corrected Data
    activity5: string; // Final Folder Verification
  };
  
  // Screenshot Captions/Notes
  screenshotNotes: {
    activity1: string;
    activity2: string;
    activity3: string;
    activity4: string;
    activity5: string;
  };

  // Written Answers
  answers: {
    activity1: string;
    activity2: string;
    activity4: string;
    reflection: string;
  };

  // Interactive Tool States
  observationReport: ObservationReportData;
  activity3Table: SpreadsheetRow[];
  activity4Table: SpreadsheetRow[];
  
  // Checklist
  checklist: {
    mainFolderNamed: boolean;
    subfoldersContainFiles: boolean;
    dynamicFormulasUsed: boolean;
    instructorErrorFixed: boolean;
    screenshotsUntampered: boolean;
    allAnswersFilled: boolean;
    workstationClean: boolean;
  };

  lastSaved?: string;
}

export const INITIAL_SPREADSHEET_DATA: SpreadsheetRow[] = [
  { id: '1', item: 'Printer Paper', bridge: 15, engineRoom: 20, crewArea: 10, minimum: 30, total: 45, status: 'SUFFICIENT' },
  { id: '2', item: 'USB Drives', bridge: 8, engineRoom: 12, crewArea: 5, minimum: 20, total: 25, status: 'SUFFICIENT' },
  { id: '3', item: 'Mouse', bridge: 4, engineRoom: 6, crewArea: 3, minimum: 8, total: 13, status: 'SUFFICIENT' },
  { id: '4', item: 'Keyboard', bridge: 3, engineRoom: 4, crewArea: 2, minimum: 5, total: 9, status: 'SUFFICIENT' },
  { id: '5', item: 'LAN Cable', bridge: 10, engineRoom: 15, crewArea: 8, minimum: 20, total: 33, status: 'SUFFICIENT' },
];

// Error-injected dataset for Activity 4
export const BUGGY_SPREADSHEET_DATA: SpreadsheetRow[] = [
  { id: '1', item: 'Printer Paper', bridge: 15, engineRoom: 20, crewArea: 10, minimum: 30, total: 45, status: 'SUFFICIENT' },
  { id: '2', item: 'USB Drives', bridge: 8, engineRoom: 12, crewArea: 5, minimum: 20, total: 20, status: 'LOW' }, // Error: Total only summed Bridge + Engine (8+12=20 instead of 25)
  { id: '3', item: 'Mouse', bridge: 4, engineRoom: 6, crewArea: 3, minimum: 8, total: 13, status: 'SUFFICIENT' },
  { id: '4', item: 'Keyboard', bridge: 3, engineRoom: 4, crewArea: 2, minimum: 5, total: 9, status: 'SUFFICIENT' },
  { id: '5', item: 'LAN Cable', bridge: 10, engineRoom: 15, crewArea: 8, minimum: 20, total: 33, status: 'SUFFICIENT' },
];

export const INITIAL_LAB_STATE: LabExerciseState = {
  student: {
    name: '',
    date: new Date().toISOString().split('T')[0],
    section: '',
    instructor: '',
    course: 'ICT – Software Applications and Network Systems Used in Seagoing Ships',
    program: 'Bachelor of Science in Marine Transportation (BSMT)',
    duration: '3 Hours | Applications, Document Prep & Data Processing',
  },
  screenshots: {
    activity1: '',
    activity2: '',
    activity3: '',
    activity4: '',
    activity5: '',
  },
  screenshotNotes: {
    activity1: '',
    activity2: '',
    activity3: '',
    activity4: '',
    activity5: '',
  },
  answers: {
    activity1: '',
    activity2: '',
    activity4: '',
    reflection: '',
  },
  observationReport: {
    vesselName: 'M/V HCDC VOYAGER',
    cadetName: '',
    position: 'Cadet',
    location: 'Bridge',
    observationText: 'Workstation hardware is secure and functional. Monitor display is clear with no flickering. Keyboard, mouse, and LAN connectivity are verified operational prior to watch departure.',
    filename: 'ICT_Observation_',
  },
  activity3Table: JSON.parse(JSON.stringify(INITIAL_SPREADSHEET_DATA)),
  activity4Table: JSON.parse(JSON.stringify(BUGGY_SPREADSHEET_DATA)),
  checklist: {
    mainFolderNamed: false,
    subfoldersContainFiles: false,
    dynamicFormulasUsed: false,
    instructorErrorFixed: false,
    screenshotsUntampered: false,
    allAnswersFilled: false,
    workstationClean: false,
  },
};
