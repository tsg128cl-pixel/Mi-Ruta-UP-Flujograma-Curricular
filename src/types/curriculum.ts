export type CourseStatus = 'pendiente' | 'llevando' | 'logrado';

export type CourseCategory = 'obligatorio' | 'carrera' | 'bloque' | 'electivo';

export type FacultyId = 'ingenieria' | 'derecho' | 'economia' | 'empresariales';

export type ThemeId =
  | 'original'
  | 'rosado'
  | 'celeste'
  | 'amarillo'
  | 'naranja'
  | 'rojo'
  | 'verde';

export type PlanId = '2027' | '2022';

export type LegendStatusFilter = 'all' | 'aprobado' | 'llevando' | 'disponible';

export interface ProfessorSchedule {
  name: string;
  schedule: string;
}

export interface CourseSummary {
  logro: string;
  contenidos: string;
  competencias: string;
}

export interface BlockCourseOption {
  id: string;
  name: string;
  code: string;
  department: string;
  credits: number;
  summary: string;
  professors: ProfessorSchedule[];
  summerOffered?: boolean;
}

export interface Course {
  id: string;
  code?: string;
  name: string;
  plan2022Name?: string;
  plan2022Code?: string;
  plan2022Credits?: number;
  cycle: number; // 0 to 10
  row: number; // Vertical lane position inside cycle column (0..5)
  credits: number;
  theoryHours: number;
  practiceHours: number;
  department: string;
  category: CourseCategory;
  prereqIds: string[];
  minCreditsRequired?: number;
  altCreditsRequired?: number; // e.g. "o 90 créditos"
  prereqText: string;
  summary: CourseSummary;
  professors: ProfessorSchedule[];
  blockOptions?: BlockCourseOption[];
  isElectiveSlot?: boolean;
}

export interface CycleMeta {
  cycle: number;
  label: string;
  stage: 'general' | 'profesional';
  stageSubLabel?: string;
  totalCredits: number;
}

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  swatch: string;
  pageBg: string;
  accentBg: string;
  accentHover: string;
  accentText: string;
  accentRing: string;
  softSurface: string;
  borderTint: string;
  progressFill: string;
  doodleColor: string;
  pixelColors: [string, string, string];
}
