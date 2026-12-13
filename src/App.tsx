import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, ChevronDown, Palette, RotateCcw, X } from 'lucide-react';
import {
  CAREERS_LIST,
  COURSES,
  THEME_CONFIGS,
  TOTAL_CAREER_CREDITS,
} from './data/curriculumData';
import {
  CourseCategory,
  CourseStatus,
  FacultyId,
  LegendStatusFilter,
  PlanId,
  ThemeId,
} from './types/curriculum';
import { FlowchartCanvas } from './components/FlowchartCanvas';
import { LegendPanel } from './components/LegendPanel';
import { OctopusMascot } from './components/OctopusMascot';
import { StartScreen } from './components/StartScreen';
import { OctopusTourOverlay } from './components/OctopusTourOverlay';
import { LabUpOctopus } from './components/LabUpOctopus';

const STORAGE_KEY = 'mirutaup_historial_v1';

interface SavedState {
  userName: string;
  themeId: ThemeId;
  plan: PlanId;
  careerName: string;
  statuses: Record<string, CourseStatus>;
  selectedBlockOptions: Record<string, string>;
  selectedElectives: Record<string, string>;
}

const DEFAULT_STATE: SavedState = {
  userName: 'Valeria',
  themeId: 'original',
  plan: '2027',
  careerName: 'Ingeniería en Innovación y Diseño',
  statuses: {},
  selectedBlockOptions: {},
  selectedElectives: {},
};

function loadInitialState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      statuses: parsed.statuses || {},
      selectedBlockOptions: parsed.selectedBlockOptions || {},
      selectedElectives: parsed.selectedElectives || {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [saved, setSaved] = useState<SavedState>(loadInitialState);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isPlanMenuOpen, setIsPlanMenuOpen] = useState(false);
  const [isCareerMenuOpen, setIsCareerMenuOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(saved.userName);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [legendStatusFilter, setLegendStatusFilter] =
    useState<LegendStatusFilter>('all');
  const [legendCategoryFilter, setLegendCategoryFilter] =
    useState<CourseCategory | null>(null);
  const [navNotice, setNavNotice] = useState<string | null>(null);
  const [screenMode, setScreenMode] = useState<'start' | 'flowchart'>('start');
  const [showTour, setShowTour] = useState(false);
  const [customOctopusQuote, setCustomOctopusQuote] = useState<string | null>(null);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [showFloatingOctopus, setShowFloatingOctopus] = useState(false);
  const markedLogradoSinceOpenRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Ignore storage quota errors
    }
  }, [saved]);

  useEffect(() => {
    if (!navNotice) return;
    const t = setTimeout(() => setNavNotice(null), 2800);
    return () => clearTimeout(t);
  }, [navNotice]);

  const theme = THEME_CONFIGS[saved.themeId] || THEME_CONFIGS.original;

  const currentCareerMeta =
    CAREERS_LIST.find((c) => c.name === saved.careerName) || CAREERS_LIST[0];
  const faculty: FacultyId = currentCareerMeta.faculty;
  const totalCareerCredits =
    saved.careerName === 'Ingeniería en Innovación y Diseño'
      ? TOTAL_CAREER_CREDITS
      : currentCareerMeta.credits;

  // Credit & Course Counts
  const stats = useMemo(() => {
    let approvedCount = 0;
    let approvedCredits = 0;
    let takingCount = 0;
    let takingCredits = 0;

    COURSES.forEach((course) => {
      const st = saved.statuses[course.id] || 'pendiente';
      const credits =
        saved.plan === '2022' && course.plan2022Credits !== undefined
          ? course.plan2022Credits
          : course.credits;
      if (st === 'logrado') {
        approvedCount += 1;
        approvedCredits += credits;
      } else if (st === 'llevando') {
        takingCount += 1;
        takingCredits += credits;
      }
    });

    const selectedCoursesCount = approvedCount + takingCount;
    const selectedCreditsTotal = approvedCredits + takingCredits;

    return {
      approvedCount,
      approvedCredits,
      takingCount,
      takingCredits,
      selectedCoursesCount,
      selectedCreditsTotal,
    };
  }, [saved.statuses, saved.plan]);

  // Courses currently available to take (prerequisites & min credits satisfied, not yet completed/taking)
  const availableCourseIds = useMemo(() => {
    const set = new Set<string>();
    COURSES.forEach((course) => {
      const st = saved.statuses[course.id] || 'pendiente';
      if (st !== 'pendiente') return;

      const minCreditsOk =
        !course.minCreditsRequired ||
        stats.approvedCredits >= course.minCreditsRequired;

      const altCreditsOk =
        course.altCreditsRequired !== undefined &&
        stats.approvedCredits >= course.altCreditsRequired;

      const prereqsOk =
        course.prereqIds.length === 0 ||
        course.prereqIds.every((pid) => saved.statuses[pid] === 'logrado');

      if (minCreditsOk && (prereqsOk || altCreditsOk)) {
        set.add(course.id);
      }
    });
    return set;
  }, [saved.statuses, stats.approvedCredits]);

  const progressPercent = Math.min(
    100,
    Math.round((stats.approvedCredits / totalCareerCredits) * 100)
  );

  const buildProgressMotivation = (
    approvedCount: number,
    approvedCredits: number,
    completedCycleNum?: number
  ) => {
    if (completedCycleNum === 0) {
      return `¡Felicidades cachimbo! Ya aprobaste los ${approvedCredits} créditos del Ciclo 0 (${approvedCount} cursos). ¡Qué gran inicio en la UP!`;
    }
    if (completedCycleNum === 10 || approvedCredits >= totalCareerCredits) {
      return `¡Increíble logro, futuro graduado! Completaste ${approvedCount} cursos y ${approvedCredits} créditos. ¡Toda la malla superada!`;
    }
    if (completedCycleNum !== undefined) {
      return `¡Bravo! Terminaste el Ciclo ${completedCycleNum} y ya sumas ${approvedCredits} créditos aprobados en ${approvedCount} cursos.`;
    }
    if (approvedCount === 0) {
      return '¡Marca tus cursos aprobados en el flujograma para calcular tu avance en la carrera!';
    }
    const pct = Math.round((approvedCredits / totalCareerCredits) * 100);
    if (pct < 25) {
      return `¡Excelente arranque con ${approvedCount} cursos y ${approvedCredits} créditos (${pct}%)! Cada curso aprobado suma hacia tu meta.`;
    }
    if (pct < 55) {
      return `¡Qué buen ritmo! Ya aprobaste ${approvedCount} cursos (${approvedCredits} créditos, ${pct}% de la carrera). Tu base está súper sólida.`;
    }
    if (pct < 85) {
      return `¡Imparable! Llevas ${approvedCount} cursos y ${approvedCredits} créditos logrados (${pct}%). Ya dominas más de la mitad de la carrera.`;
    }
    return `¡Ya casi llegas a la meta! ${approvedCount} cursos y ${approvedCredits} créditos aprobados (${pct}%). ¡Falta muy poco para graduarte!`;
  };

  const triggerOctopusCelebration = (
    approvedCount: number,
    approvedCredits: number,
    completedCycleNum?: number
  ) => {
    const msg = buildProgressMotivation(
      approvedCount,
      approvedCredits,
      completedCycleNum
    );
    setCustomOctopusQuote(msg);
    setCelebrateKey((k) => k + 1);
    setShowFloatingOctopus(true);
  };

  useEffect(() => {
    if (!showFloatingOctopus) return;
    const t = setTimeout(() => setShowFloatingOctopus(false), 6200);
    return () => clearTimeout(t);
  }, [showFloatingOctopus, celebrateKey]);

  const handleStatusChange = (courseId: string, status: CourseStatus) => {
    const nextStatuses = {
      ...saved.statuses,
      [courseId]: status,
    };

    setSaved((prev) => ({
      ...prev,
      statuses: nextStatuses,
    }));

    if (status === 'logrado') {
      markedLogradoSinceOpenRef.current = true;
      // Check if this completed an entire vertical cycle
      const targetCourse = COURSES.find((c) => c.id === courseId);
      if (targetCourse) {
        const cycleCourses = COURSES.filter(
          (c) => c.cycle === targetCourse.cycle
        );
        const allCycleDone = cycleCourses.every(
          (c) => nextStatuses[c.id] === 'logrado'
        );
        if (allCycleDone) {
          let nextApproved = 0;
          let nextCredits = 0;
          COURSES.forEach((c) => {
            if (nextStatuses[c.id] === 'logrado') {
              nextApproved += 1;
              nextCredits +=
                saved.plan === '2022' && c.plan2022Credits !== undefined
                  ? c.plan2022Credits
                  : c.credits;
            }
          });
          triggerOctopusCelebration(nextApproved, nextCredits, targetCourse.cycle);
        }
      }
    }
  };

  const handleSelectCourse = (courseId: string | null) => {
    // When closing the popover after marking course(s) Logrado, pop up the octopus with a motivational phrase!
    if (
      courseId === null &&
      selectedCourseId !== null &&
      markedLogradoSinceOpenRef.current &&
      stats.approvedCount > 0
    ) {
      markedLogradoSinceOpenRef.current = false;
      triggerOctopusCelebration(stats.approvedCount, stats.approvedCredits);
    } else if (courseId !== null) {
      markedLogradoSinceOpenRef.current = false;
    }
    setSelectedCourseId(courseId);
  };

  const handleSelectBlockOption = (courseId: string, optionId: string) => {
    setSaved((prev) => ({
      ...prev,
      selectedBlockOptions: {
        ...prev.selectedBlockOptions,
        [courseId]: optionId,
      },
    }));
  };

  const handleSelectElective = (courseId: string, electiveName: string) => {
    setSaved((prev) => ({
      ...prev,
      selectedElectives: {
        ...prev.selectedElectives,
        [courseId]: electiveName,
      },
    }));
  };

  const handleCommitName = () => {
    const cleaned = nameDraft.trim() || 'Estudiante UP';
    setSaved((prev) => ({ ...prev, userName: cleaned }));
    setNameDraft(cleaned);
    setEditingName(false);
  };

  const handleResetProgress = () => {
    setSaved((prev) => ({
      ...prev,
      statuses: {},
      selectedBlockOptions: {},
      selectedElectives: {},
    }));
    setSelectedCourseId(null);
    setCustomOctopusQuote(null);
    setShowFloatingOctopus(false);
  };

  const handleEnterFromStart = (enteredValue: string) => {
    if (enteredValue) {
      let parsedName = enteredValue;
      if (enteredValue.includes('@')) {
        const localPart = enteredValue.split('@')[0] || '';
        const firstToken = localPart.split(/[._-]/)[0] || '';
        if (firstToken && !/^\d+$/.test(firstToken)) {
          parsedName =
            firstToken.charAt(0).toUpperCase() +
            firstToken.slice(1).toLowerCase();
        }
      } else if (!/^\d+$/.test(enteredValue)) {
        const firstWord = enteredValue.split(/\s+/)[0];
        if (firstWord) {
          parsedName =
            firstWord.charAt(0).toUpperCase() + firstWord.slice(1);
        }
      }
      if (parsedName && !/^\d+$/.test(parsedName)) {
        setSaved((prev) => ({ ...prev, userName: parsedName }));
        setNameDraft(parsedName);
      }
    }
    setScreenMode('flowchart');
    setShowTour(true);
  };

  if (screenMode === 'start') {
    return <StartScreen onCompleteTransition={handleEnterFromStart} />;
  }

  return (
    <div
      style={{ backgroundColor: theme.pageBg }}
      className="min-h-screen relative overflow-x-hidden transition-colors duration-300 text-slate-900"
      onClick={() => {
        setIsThemeMenuOpen(false);
        setIsPlanMenuOpen(false);
        setIsCareerMenuOpen(false);
      }}
    >
      {/* Background Geometric Accents matching the Mi Ruta UP start screen */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden z-0"
        aria-hidden="true"
      >
        {/* Top-left beige block & left edge vibrant pixels */}
        <div
          className="absolute top-0 left-0 w-10 h-14 opacity-75"
          style={{
            backgroundColor:
              saved.themeId === 'original' ? '#E6CFA7' : theme.pixelColors[0],
          }}
        />
        <div
          className="absolute top-[30%] left-0 w-9 h-12 opacity-85"
          style={{ backgroundColor: theme.pixelColors[2] }}
        />
        <div
          className="absolute top-[34%] left-7 w-5 h-5 opacity-95"
          style={{ backgroundColor: theme.pixelColors[1] }}
        />
        <div
          className="absolute top-[41%] left-0 w-6 h-8 opacity-95"
          style={{ backgroundColor: theme.pixelColors[0] }}
        />
        <div
          className="absolute bottom-[16%] left-0 w-8 h-24 opacity-50"
          style={{
            backgroundColor:
              saved.themeId === 'original' ? '#C4B5FD' : theme.pixelColors[2],
          }}
        />

        {/* Right edge vibrant pixels */}
        <div
          className="absolute top-[10%] right-0 w-12 h-14 opacity-95"
          style={{ backgroundColor: theme.pixelColors[0] }}
        />
        <div
          className="absolute top-[48%] right-0 w-8 h-9 opacity-75"
          style={{
            backgroundColor:
              saved.themeId === 'original' ? '#67E8F9' : theme.pixelColors[2],
          }}
        />
        <div
          className="absolute bottom-[12%] right-0 w-11 h-28 opacity-95"
          style={{ backgroundColor: theme.pixelColors[1] }}
        />

        {/* Subtle line-art globe/handshake & rocket motifs matching start screen */}
        <svg
          width="110"
          height="110"
          viewBox="0 0 80 80"
          fill="none"
          className="absolute top-24 left-1 opacity-30"
          style={{ color: theme.doodleColor }}
        >
          <circle cx="40" cy="36" r="24" stroke="currentColor" strokeWidth="2.4" />
          <ellipse cx="40" cy="36" rx="11" ry="24" stroke="currentColor" strokeWidth="2" />
          <line x1="16" y1="36" x2="64" y2="36" stroke="currentColor" strokeWidth="2" />
        </svg>
        <svg
          width="110"
          height="110"
          viewBox="0 0 80 80"
          fill="none"
          className="absolute bottom-6 left-2 opacity-30"
          style={{ color: theme.doodleColor }}
        >
          <path
            d="M40 12 C50 24, 52 44, 46 58 L34 58 C28 44, 30 24, 40 12 Z"
            stroke="currentColor"
            strokeWidth="2.4"
          />
          <circle cx="40" cy="32" r="5" stroke="currentColor" strokeWidth="2" />
          <path d="M34 50 L24 60 L34 58" stroke="currentColor" strokeWidth="2" />
          <path d="M46 50 L56 60 L46 58" stroke="currentColor" strokeWidth="2" />
        </svg>
        <svg
          width="105"
          height="105"
          viewBox="0 0 80 80"
          fill="none"
          className="absolute bottom-4 right-2 opacity-25"
          style={{ color: theme.doodleColor }}
        >
          <circle cx="40" cy="36" r="24" stroke="currentColor" strokeWidth="2.4" />
          <ellipse cx="40" cy="36" rx="11" ry="24" stroke="currentColor" strokeWidth="2" />
          <line x1="16" y1="36" x2="64" y2="36" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 pt-3 pb-16">
        {/* Top Row: Centered Dark Blue Welcome Banner + Right Corner Compact Theme Button (<= 3cm wide) */}
        <header className="relative z-50 flex items-center justify-center min-h-[52px]">
          {/* Centered Dark Blue Banner */}
          <div className="bg-[#0B2545] text-white px-6 py-2.5 rounded-xl shadow-md flex items-center justify-center gap-1.5 text-center">
            <span className="text-sm sm:text-base font-medium tracking-tight">
              Bienvenido{' '}
              {editingName ? (
                <input
                  type="text"
                  value={nameDraft}
                  autoFocus
                  onChange={(e) => setNameDraft(e.target.value)}
                  onBlur={handleCommitName}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCommitName();
                    if (e.key === 'Escape') {
                      setNameDraft(saved.userName);
                      setEditingName(false);
                    }
                  }}
                  className="bg-white/15 text-white px-2 py-0.5 rounded-md w-32 text-center font-bold outline-none ring-1 ring-white/40"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(saved.userName);
                    setEditingName(true);
                  }}
                  title="Haz clic para editar tu nombre"
                  className="font-bold underline decoration-white/40 underline-offset-4 hover:decoration-white cursor-pointer"
                >
                  {saved.userName}
                </button>
              )}
              , veamos tu malla
            </span>
          </div>

          {/* Right Corner Theme Button (Strictly <= 3cm / ~112px wide) */}
          <div
            className="relative z-50 sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsThemeMenuOpen((o) => !o)}
              style={{ maxWidth: '112px' }}
              className="w-[104px] px-2.5 py-2 bg-white border border-slate-300 rounded-xl shadow-xs hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5 shrink-0" style={{ color: theme.accentBg }} />
              <span>Tema</span>
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 border border-slate-300"
                style={{ backgroundColor: theme.swatch }}
              />
            </button>

            {isThemeMenuOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl border border-slate-200 shadow-2xl p-1.5 z-[100]">
                <div className="px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                  Elige un color
                </div>
                {(Object.keys(THEME_CONFIGS) as ThemeId[]).map((tid) => {
                  const t = THEME_CONFIGS[tid];
                  const active = saved.themeId === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => {
                        setSaved((prev) => ({ ...prev, themeId: tid }));
                        setIsThemeMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>{t.label}</span>
                      <span
                        className="w-4 h-4 rounded-full border border-black/15"
                        style={{ backgroundColor: t.swatch }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        {/* Top-Left Navigation: 1 Historial - 2 Resultado - 3 Resumen */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Secciones de la malla"
            className="inline-flex items-center gap-1.5 bg-white/85 backdrop-blur-xs border border-slate-300/80 rounded-xl p-1 shadow-xs"
          >
            <button
              type="button"
              onClick={() => setNavNotice(null)}
              style={{ backgroundColor: theme.accentBg }}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white shadow-xs whitespace-nowrap cursor-pointer"
            >
              1 Historial
            </button>
            <button
              type="button"
              onClick={() =>
                setNavNotice('Estás en 1 Historial. La vista 2 Resultado estará disponible próximamente.')
              }
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
            >
              2 Resultado
            </button>
            <button
              type="button"
              onClick={() =>
                setNavNotice('Estás en 1 Historial. La vista 3 Resumen estará disponible próximamente.')
              }
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
            >
              3 Resumen
            </button>
          </nav>

          {navNotice && (
            <div className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 shadow-xs">
              {navNotice}
            </div>
          )}
        </div>

        {/* Heading ("Marca los cursos que ya aprobaste") + Horizontal Credit Level Bar */}
        <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="font-display-formal font-bold text-2xl sm:text-[32px] leading-tight text-slate-900 tracking-tight">
              Marca los cursos que ya aprobaste
            </h1>

            {/* < 0.5 cm below: Selected courses count & equivalent credits */}
            <p className="mt-1 text-sm text-slate-700 font-medium font-mono-tabular">
              {stats.approvedCount} cursos aprobados ({stats.approvedCredits} créditos)
              {stats.takingCount > 0 && (
                <span className="text-slate-500">
                  {' '}
                  · {stats.takingCount} llevando ({stats.takingCredits} créditos)
                </span>
              )}
              <span className="text-slate-500">
                {' '}
                · Total seleccionados: {stats.selectedCoursesCount} cursos ({stats.selectedCreditsTotal} créditos)
              </span>
            </p>
          </div>

          {/* Horizontal Credit Progress Level Bar */}
          <div className="w-full lg:w-[440px] shrink-0">
            {/* Top-left above the bar: Total career credits */}
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span className="font-mono-tabular">
                Total de la carrera: {totalCareerCredits} créditos
              </span>
              <span className="font-mono-tabular text-slate-500">
                {progressPercent}% completado
              </span>
            </div>

            {/* Level Bar with completed credits shown on the right */}
            <div className="relative h-8 w-full bg-white border-2 border-slate-300 rounded-xl overflow-hidden flex items-center shadow-xs">
              <div
                style={{
                  width: `${progressPercent}%`,
                  backgroundColor: theme.progressFill,
                }}
                className="h-full transition-all duration-300 ease-out"
              />
              <span
                className={`absolute right-3 text-xs font-bold font-mono-tabular ${
                  progressPercent > 72 ? 'text-white' : 'text-slate-900'
                }`}
              >
                {stats.approvedCredits} créditos hechos
              </span>
            </div>
          </div>
        </div>

        {/* ~1 cm below: PLAN 2027 (dropdown) + Carrera */}
        <div
          className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-wrap items-center gap-3">
            {/* PLAN Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsPlanMenuOpen((o) => !o);
                  setIsCareerMenuOpen(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-300 rounded-xl text-sm font-bold text-slate-900 hover:border-slate-400 transition-colors shadow-xs cursor-pointer"
              >
                <span>PLAN {saved.plan}</span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>

              {isPlanMenuOpen && (
                <div className="absolute left-0 mt-1.5 w-60 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-40">
                  <button
                    type="button"
                    onClick={() => {
                      setSaved((prev) => ({ ...prev, plan: '2027' }));
                      setIsPlanMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      saved.plan === '2027'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Plan 2027 (Vigente)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSaved((prev) => ({ ...prev, plan: '2022' }));
                      setIsPlanMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer mt-0.5 ${
                      saved.plan === '2022'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Plan 2022 (Equivalencias anteriores)
                  </button>
                </div>
              )}
            </div>

            {/* Carrera Selector / Display */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsCareerMenuOpen((o) => !o);
                  setIsPlanMenuOpen(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/90 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 hover:bg-white transition-colors shadow-xs cursor-pointer"
              >
                <span className="text-slate-500 font-normal">Carrera:</span>
                <span className="font-bold text-slate-900">{saved.careerName}</span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>

              {isCareerMenuOpen && (
                <div className="absolute left-0 mt-1.5 w-72 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-40">
                  {CAREERS_LIST.map((car) => (
                    <button
                      key={car.name}
                      type="button"
                      onClick={() => {
                        setSaved((prev) => ({ ...prev, careerName: car.name }));
                        setIsCareerMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        saved.careerName === car.name
                          ? 'bg-slate-900 text-white font-semibold'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>{car.name}</span>
                      <span className="text-[10.5px] opacity-75 font-mono-tabular">
                        {car.credits} cr.
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {stats.selectedCoursesCount > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {stats.approvedCount > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    triggerOctopusCelebration(
                      stats.approvedCount,
                      stats.approvedCredits
                    )
                  }
                  style={{ backgroundColor: theme.accentBg }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Listo, ya elegí mis cursos
                </button>
              )}
              <button
                type="button"
                onClick={handleResetProgress}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white/80 hover:bg-white border border-slate-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar malla
              </button>
            </div>
          )}
        </div>

        {/* GIANT FLOWCHART RECTANGLE (leaving page borders, and large bottom border for Leyenda + Pulpo) */}
        <main className="relative">
          <FlowchartCanvas
            courses={COURSES}
            statuses={saved.statuses}
            selectedBlockOptions={saved.selectedBlockOptions}
            selectedElectives={saved.selectedElectives}
            selectedCourseId={selectedCourseId}
            legendStatusFilter={legendStatusFilter}
            legendCategoryFilter={legendCategoryFilter}
            availableCourseIds={availableCourseIds}
            completedCredits={stats.approvedCredits}
            plan={saved.plan}
            faculty={faculty}
            theme={theme}
            onSelectCourse={handleSelectCourse}
            onChangeStatus={handleStatusChange}
            onSelectBlockOption={handleSelectBlockOption}
            onSelectElective={handleSelectElective}
          />
        </main>

        {/* LARGE BOTTOM MARGIN AREA: Left = Leyenda (higher up directly below flowchart) | Right = Lab UP Pulpo de cabeza */}
        <section
          aria-label="Leyenda y mascota"
          className="mt-2.5 flex flex-col lg:flex-row items-start justify-between gap-6"
        >
          {/* Bottom-Left: Leyenda */}
          <LegendPanel
            courses={COURSES}
            statuses={saved.statuses}
            availableCourseIds={availableCourseIds}
            statusFilter={legendStatusFilter}
            categoryFilter={legendCategoryFilter}
            plan={saved.plan}
            faculty={faculty}
            onChangeStatusFilter={setLegendStatusFilter}
            onChangeCategoryFilter={setLegendCategoryFilter}
            onSelectCourse={(id) => {
              handleSelectCourse(id);
              const el = document.getElementById(`course-card-${id}`);
              el?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
            }}
          />

          {/* Bottom-Right: Upside-down Lab UP Octopus Mascot hugging the flowchart */}
          <div className="self-end lg:self-start pt-1 lg:pt-0 pr-2 min-h-[130px]">
            {!showTour && (
              <OctopusMascot
                customQuote={customOctopusQuote}
                celebrateKey={celebrateKey}
              />
            )}
          </div>
        </section>
      </div>

      {/* Floating Lab UP Octopus celebration toast when student finishes choosing completed courses */}
      <AnimatePresence>
        {showFloatingOctopus && !showTour && customOctopusQuote && (
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.92 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="fixed bottom-4 right-4 z-[90] flex items-end gap-2.5 max-w-[420px]"
          >
            <div className="relative bg-white border-2 border-slate-900 rounded-2xl px-4 py-3 shadow-[4px_4px_0px_#0F172A] text-slate-900">
              <button
                type="button"
                onClick={() => setShowFloatingOctopus(false)}
                aria-label="Cerrar mensaje motivador"
                className="absolute top-1.5 right-1.5 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <p className="text-xs font-bold leading-relaxed pr-5">
                {customOctopusQuote}
              </p>
            </div>
            <motion.div
              animate={{ y: [0, -6, 0], rotate: [-4, 4, -4] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="shrink-0"
            >
              <LabUpOctopus size={96} className="drop-shadow-lg" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Octopus Camera-Cover -> Pull-Back -> Tutorial -> Slow Descent Overlay */}
      {showTour && (
        <OctopusTourOverlay onFinishTour={() => setShowTour(false)} />
      )}
    </div>
  );
}
