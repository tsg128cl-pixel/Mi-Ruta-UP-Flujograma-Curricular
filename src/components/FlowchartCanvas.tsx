import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Minus, Plus, Sparkles } from 'lucide-react';
import {
  Course,
  CourseCategory,
  CourseStatus,
  FacultyId,
  LegendStatusFilter,
  PlanId,
  ThemeConfig,
} from '../types/curriculum';
import {
  CATEGORY_STYLES,
  CYCLES_META,
  FACULTY_COLORS,
} from '../data/curriculumData';
import { CoursePopover } from './CoursePopover';

interface FlowchartCanvasProps {
  courses: Course[];
  statuses: Record<string, CourseStatus>;
  selectedBlockOptions: Record<string, string>;
  selectedElectives: Record<string, string>;
  selectedCourseId: string | null;
  legendStatusFilter: LegendStatusFilter;
  legendCategoryFilter: CourseCategory | null;
  availableCourseIds: Set<string>;
  completedCredits: number;
  plan: PlanId;
  faculty: FacultyId;
  theme: ThemeConfig;
  onSelectCourse: (courseId: string | null) => void;
  onChangeStatus: (courseId: string, status: CourseStatus) => void;
  onSelectBlockOption: (courseId: string, optionId: string) => void;
  onSelectElective: (courseId: string, electiveName: string) => void;
}

// Logical coordinate constants so all 11 cycles fit cleanly at 100% zoom
const COL_WIDTH = 122;
const COL_GAP = 14;
const PADDING_X = 20;
const CARD_WIDTH = 114;
const CARD_HEIGHT = 76;
const ROW_STEP = 94;
const PADDING_TOP = 38;
const MAX_ROWS = 6;

const LOGICAL_WIDTH = PADDING_X * 2 + 11 * COL_WIDTH + 10 * COL_GAP;
const LOGICAL_HEIGHT = PADDING_TOP + MAX_ROWS * ROW_STEP + 24;

function getCardCoords(cycle: number, row: number) {
  const x = PADDING_X + cycle * (COL_WIDTH + COL_GAP) + (COL_WIDTH - CARD_WIDTH) / 2;
  const y = PADDING_TOP + row * ROW_STEP;
  return { x, y };
}

export const FlowchartCanvas: React.FC<FlowchartCanvasProps> = ({
  courses,
  statuses,
  selectedBlockOptions,
  selectedElectives,
  selectedCourseId,
  legendStatusFilter,
  legendCategoryFilter,
  availableCourseIds,
  completedCredits,
  plan,
  faculty,
  theme,
  onSelectCourse,
  onChangeStatus,
  onSelectBlockOption,
  onSelectElective,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(1320);
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [popoverPos, setPopoverPos] = useState<{
    left: number;
    top: number;
    placement: 'right' | 'left';
  } | null>(null);

  // Measure giant container width so 100% zoom always shows the entire 11-column flowchart
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const updateWidth = () => {
      setContainerWidth(el.clientWidth);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Base scale that fits the whole flowchart cleanly inside the giant container at 100%
  const fitAllScale = useMemo(() => {
    const usable = Math.max(containerWidth - 16, 680);
    return Math.min(1, usable / LOGICAL_WIDTH);
  }, [containerWidth]);

  const effectiveScale = fitAllScale * (zoomPercent / 100);
  const scaledWidth = LOGICAL_WIDTH * effectiveScale;
  const scaledHeight = LOGICAL_HEIGHT * effectiveScale;

  // Map course lookup & completed cycles
  const courseMap = useMemo(() => {
    const map: Record<string, Course> = {};
    courses.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [courses]);

  const completedCycles = useMemo(() => {
    const result: Record<number, boolean> = {};
    for (let c = 0; c <= 10; c++) {
      const cycleCourses = courses.filter((course) => course.cycle === c);
      result[c] =
        cycleCourses.length > 0 &&
        cycleCourses.every((course) => statuses[course.id] === 'logrado');
    }
    return result;
  }, [courses, statuses]);

  // First (topmost) course ID of each vertical cycle column
  const firstCourseByCycle = useMemo(() => {
    const first: Record<number, string> = {};
    for (let c = 0; c <= 10; c++) {
      const sorted = courses
        .filter((course) => course.cycle === c)
        .sort((a, b) => a.row - b.row);
      if (sorted[0]) first[c] = sorted[0].id;
    }
    return first;
  }, [courses]);

  // Direct connections for selected course
  const selectedCourse = selectedCourseId ? courseMap[selectedCourseId] : null;

  const directPrereqSet = useMemo(() => {
    if (!selectedCourse) return new Set<string>();
    return new Set(selectedCourse.prereqIds);
  }, [selectedCourse]);

  const directUnlockSet = useMemo(() => {
    if (!selectedCourse) return new Set<string>();
    return new Set(
      courses
        .filter((c) => c.prereqIds.includes(selectedCourse.id))
        .map((c) => c.id)
    );
  }, [selectedCourse, courses]);

  // Position floating popover next to clicked course card
  const computePopoverForCourse = (courseId: string) => {
    const cardEl = document.getElementById(`course-card-${courseId}`);
    const course = courseMap[courseId];
    if (!cardEl || !course) return;
    const rect = cardEl.getBoundingClientRect();
    const popoverWidth = 370;
    const popoverMaxH = Math.min(window.innerHeight * 0.76, 540);
    const margin = 12;

    const placeLeft = course.cycle >= 7 || rect.right + margin + popoverWidth > window.innerWidth;
    let left = placeLeft ? rect.left - popoverWidth - margin : rect.right + margin;
    left = Math.max(12, Math.min(left, window.innerWidth - popoverWidth - 12));

    let top = rect.top - 24;
    top = Math.max(12, Math.min(top, window.innerHeight - popoverMaxH - 12));

    setPopoverPos({
      left,
      top,
      placement: placeLeft ? 'left' : 'right',
    });
  };

  useEffect(() => {
    if (!selectedCourseId) {
      setPopoverPos(null);
      return;
    }
    computePopoverForCourse(selectedCourseId);
  }, [selectedCourseId, zoomPercent, containerWidth]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectCourse(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onSelectCourse]);

  // Build SVG edges
  const edges = useMemo(() => {
    const list: {
      id: string;
      fromId: string;
      toId: string;
      d: string;
      kind: 'normal' | 'prereq' | 'unlock';
    }[] = [];

    courses.forEach((target) => {
      target.prereqIds.forEach((sourceId, idx) => {
        const source = courseMap[sourceId];
        if (!source) return;
        const from = getCardCoords(source.cycle, source.row);
        const to = getCardCoords(target.cycle, target.row);

        const startX = from.x + CARD_WIDTH;
        const startY = from.y + CARD_HEIGHT / 2;
        const endX = to.x;
        const endY = to.y + CARD_HEIGHT / 2;

        // Clean orthogonal elbow routing with subtle offset per edge index to reduce overlap
        const midX = startX + (endX - startX) * 0.48 + ((idx % 3) - 1) * 4;
        const d =
          Math.abs(startY - endY) < 2
            ? `M ${startX} ${startY} L ${endX} ${endY}`
            : `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}`;

        let kind: 'normal' | 'prereq' | 'unlock' = 'normal';
        if (selectedCourseId) {
          if (target.id === selectedCourseId) kind = 'prereq';
          else if (source.id === selectedCourseId) kind = 'unlock';
        }

        list.push({
          id: `${sourceId}->${target.id}`,
          fromId: sourceId,
          toId: target.id,
          d,
          kind,
        });
      });
    });

    // Sort so highlighted edges render on top
    return list.sort((a, b) => {
      const score = (k: string) => (k === 'normal' ? 0 : 1);
      return score(a.kind) - score(b.kind);
    });
  }, [courses, courseMap, selectedCourseId]);

  const handleZoomOut = () => setZoomPercent((z) => Math.max(70, z - 10));
  const handleZoomIn = () => setZoomPercent((z) => Math.min(150, z + 10));

  const hasActiveFilter =
    legendStatusFilter !== 'all' || legendCategoryFilter !== null;

  const getCycleCompletionMessage = (cycle: number) => {
    if (cycle === 0) return '¡Felicidades cachimbo, terminaste el ciclo 0!';
    if (cycle === 10) return '¡Felicidades futuro graduado, has terminado la carrera!';
    return `¡Felicidades, has acabado el ciclo ${cycle}!`;
  };

  return (
    <div
      ref={wrapperRef}
      onClick={() => onSelectCourse(null)}
      className="relative w-full bg-white rounded-3xl border-2 border-slate-300/90 shadow-lg overflow-hidden select-none"
    >
      {/* Top Horizontal Division: Etapa de Formación General vs Etapa de Formación Profesional */}
      <div className="w-full overflow-x-auto custom-scrollbar">
        <div
          style={{
            width: `${Math.max(scaledWidth, containerWidth)}px`,
          }}
          className="mx-auto"
        >
          {/* Stage Bar */}
          <div
            style={{ width: `${scaledWidth}px` }}
            className="mx-auto grid border-b border-slate-300 bg-slate-50/90 text-[11px] font-bold tracking-wide text-slate-700"
          >
            <div className="flex">
              {/* Ciclos 0..4 => 5 columns */}
              <div
                style={{ width: `${(5 / 11) * 100}%` }}
                className="py-2 px-3 text-center border-r border-slate-300 uppercase"
              >
                Etapa de Formación General
              </div>
              {/* Ciclos 5..10 => 6 columns */}
              <div
                style={{ width: `${(6 / 11) * 100}%` }}
                className="py-2 px-3 text-center uppercase flex items-center justify-center gap-2"
              >
                <span>Etapa de Formación Profesional</span>
                <span className="text-[10px] font-medium normal-case text-slate-500">
                  (incluye Cierre de Formación: Ciclos 9 y 10)
                </span>
              </div>
            </div>
          </div>

          {/* Second Horizontal Division: Vertical Divisions for Ciclo 0 ... Ciclo 10 */}
          <div
            style={{ width: `${scaledWidth}px` }}
            className="mx-auto flex border-b border-slate-200 bg-white"
          >
            {CYCLES_META.map((cm, idx) => {
              const isDone = completedCycles[cm.cycle];
              return (
                <div
                  key={cm.cycle}
                  style={{ width: `${(1 / 11) * 100}%` }}
                  className={`py-2 px-1 text-center ${
                    idx < CYCLES_META.length - 1 ? 'border-r border-slate-200' : ''
                  } ${isDone ? 'bg-emerald-50/80' : ''}`}
                >
                  <div className="text-xs font-bold text-slate-800 whitespace-nowrap">
                    {cm.label}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono-tabular">
                    {cm.totalCredits} cr.
                  </div>
                </div>
              );
            })}
          </div>

          {/* Flowchart Scaled Stage */}
          <div
            className="relative mx-auto overflow-hidden"
            style={{
              width: `${scaledWidth}px`,
              height: `${scaledHeight}px`,
            }}
          >
            {/* Subtle vertical column guide lines matching Ciclo 0..10 */}
            <div
              style={{
                width: `${LOGICAL_WIDTH}px`,
                height: `${LOGICAL_HEIGHT}px`,
                transform: `scale(${effectiveScale})`,
                transformOrigin: 'top left',
              }}
              className="relative"
            >
              {/* Vertical grid lines for each cycle */}
              <div className="absolute inset-0 flex pointer-events-none">
                {CYCLES_META.map((cm, idx) => (
                  <div
                    key={cm.cycle}
                    style={{
                      width: `${LOGICAL_WIDTH / 11}px`,
                    }}
                    className={`h-full ${
                      idx < 10 ? 'border-r border-dashed border-slate-200/80' : ''
                    }`}
                  />
                ))}
              </div>

              {/* Translucent Pink Module Enclosures (Módulo de diseño, desarrollo, innovación, negocios) */}
              {[
                { label: 'Módulo de diseño', startCol: 5, endCol: 8, row: 0 },
                { label: 'Módulo de desarrollo', startCol: 5, endCol: 7, row: 1 },
                { label: 'Módulo de innovación', startCol: 5, endCol: 8, row: 2 },
                {
                  label: 'Módulo de negocios, comercio e innovación',
                  startCol: 5,
                  endCol: 8,
                  row: 3,
                },
              ].map((mod) => {
                const start = getCardCoords(mod.startCol, mod.row);
                const end = getCardCoords(mod.endCol, mod.row);
                const boxX = start.x - 8;
                const boxY = start.y - 7;
                const boxW = end.x + CARD_WIDTH + 8 - boxX;
                const boxH = CARD_HEIGHT + 21;
                return (
                  <div
                    key={mod.label}
                    style={{
                      left: `${boxX}px`,
                      top: `${boxY}px`,
                      width: `${boxW}px`,
                      height: `${boxH}px`,
                    }}
                    className="absolute z-[5] pointer-events-none rounded-2xl bg-pink-300/20 border-[1.5px] border-pink-400/55 flex items-end justify-center pb-0.5"
                  >
                    <span className="text-[9.5px] font-semibold text-pink-900/80 tracking-tight px-1.5 bg-white/75 rounded-sm">
                      {mod.label}
                    </span>
                  </div>
                );
              })}

              {/* SVG Connectors Layer */}
              <svg
                width={LOGICAL_WIDTH}
                height={LOGICAL_HEIGHT}
                className="absolute inset-0 pointer-events-none z-10"
              >
                <defs>
                  <marker
                    id="arrow-normal"
                    markerWidth="6"
                    markerHeight="6"
                    refX="5"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M0,0 L6,3 L0,6 Z" fill="#94A3B8" />
                  </marker>
                  <marker
                    id="arrow-prereq"
                    markerWidth="7"
                    markerHeight="7"
                    refX="6"
                    refY="3.5"
                    orient="auto"
                  >
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="#2563EB" />
                  </marker>
                  <marker
                    id="arrow-unlock"
                    markerWidth="7"
                    markerHeight="7"
                    refX="6"
                    refY="3.5"
                    orient="auto"
                  >
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="#D97706" />
                  </marker>
                </defs>

                {edges.map((edge) => {
                  const isHighlighted = edge.kind !== 'normal';
                  const stroke =
                    edge.kind === 'prereq'
                      ? '#2563EB'
                      : edge.kind === 'unlock'
                      ? '#D97706'
                      : '#CBD5E1';
                  const opacity = selectedCourseId
                    ? isHighlighted
                      ? 1
                      : 0.22
                    : 0.85;
                  const strokeWidth = isHighlighted ? 2.8 : 1.4;
                  const markerEnd =
                    edge.kind === 'prereq'
                      ? 'url(#arrow-prereq)'
                      : edge.kind === 'unlock'
                      ? 'url(#arrow-unlock)'
                      : 'url(#arrow-normal)';

                  return (
                    <path
                      key={edge.id}
                      d={edge.d}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeOpacity={opacity}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      markerEnd={markerEnd}
                    />
                  );
                })}
              </svg>

              {/* Course Nodes */}
              {courses.map((course) => {
                const { x, y } = getCardCoords(course.cycle, course.row);
                const status = statuses[course.id] || 'pendiente';
                const isSelected = selectedCourseId === course.id;
                const isDirectPrereq = directPrereqSet.has(course.id);
                const isDirectUnlock = directUnlockSet.has(course.id);

                // Category Color Config
                const catStyle =
                  course.category === 'carrera'
                    ? FACULTY_COLORS[faculty]
                    : CATEGORY_STYLES[course.category];

                // Legend Filter Evaluation
                const matchesStatusFilter =
                  legendStatusFilter === 'all' ||
                  (legendStatusFilter === 'aprobado' && status === 'logrado') ||
                  (legendStatusFilter === 'llevando' && status === 'llevando') ||
                  (legendStatusFilter === 'disponible' &&
                    availableCourseIds.has(course.id));

                const matchesCategoryFilter =
                  legendCategoryFilter === null ||
                  course.category === legendCategoryFilter;

                const matchesFilter = matchesStatusFilter && matchesCategoryFilter;

                // Visual State Rules:
                // - Pendiente (no seleccionado): light pastel tint of its category/faculty color (opaque, not white)
                // - Llevando: painted strong in its category/faculty color
                // - Logrado: 60% transparent (opacity 0.42) + check circle top-right (or un-transparent when Legend "Aprobado" filter is active)
                let cardBg = catStyle.softBg;
                let cardBorder = catStyle.softBorder;
                let cardText = '#1E293B';
                let cardOpacity = 1;

                if (status === 'llevando') {
                  cardBg = catStyle.strongBg;
                  cardBorder = catStyle.strongBorder;
                  cardText = catStyle.textOnStrong;
                } else if (status === 'logrado') {
                  if (legendStatusFilter === 'aprobado') {
                    cardBg = catStyle.strongBg;
                    cardBorder = catStyle.strongBorder;
                    cardText = catStyle.textOnStrong;
                    cardOpacity = 1;
                  } else {
                    cardBg = catStyle.softBg;
                    cardBorder = catStyle.strongBorder;
                    cardText = '#1E293B';
                    cardOpacity = 0.42;
                  }
                } else if (legendCategoryFilter && matchesCategoryFilter) {
                  cardBg = catStyle.strongBg;
                  cardBorder = catStyle.strongBorder;
                  cardText = catStyle.textOnStrong;
                } else if (legendStatusFilter === 'disponible' && matchesFilter) {
                  cardBg = '#ECFDF5';
                  cardBorder = '#10B981';
                  cardText = '#064E3B';
                }

                if (hasActiveFilter && !matchesFilter) {
                  cardOpacity = 0.18;
                }

                const chosenBlockOpt = course.blockOptions?.find(
                  (o) => o.id === selectedBlockOptions[course.id]
                );
                const chosenElective = selectedElectives[course.id];

                const displayTitle =
                  plan === '2022' && course.plan2022Name
                    ? course.plan2022Name
                    : course.name;

                const subTitle = chosenBlockOpt
                  ? chosenBlockOpt.name
                  : chosenElective
                  ? chosenElective
                  : null;

                const displayCredits =
                  plan === '2022' && course.plan2022Credits !== undefined
                    ? course.plan2022Credits
                    : course.credits;

                const isFirstInCompletedCycle =
                  completedCycles[course.cycle] &&
                  firstCourseByCycle[course.cycle] === course.id;

                return (
                  <React.Fragment key={course.id}>
                    {/* Cycle Completion Celebration Banner on First Course of Vertical Column */}
                    {isFirstInCompletedCycle && (
                      <div
                        style={{
                          left: `${x - 6}px`,
                          top: `${Math.max(4, y - 34)}px`,
                          width: `${CARD_WIDTH + 12}px`,
                        }}
                        className="absolute z-30 pointer-events-none flex justify-center"
                      >
                        <div className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[8.5px] font-bold leading-tight text-center shadow-md flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5 shrink-0" />
                          <span>{getCycleCompletionMessage(course.cycle)}</span>
                        </div>
                      </div>
                    )}

                    <button
                      id={`course-card-${course.id}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCourse(isSelected ? null : course.id);
                      }}
                      style={{
                        left: `${x}px`,
                        top: `${y}px`,
                        width: `${CARD_WIDTH}px`,
                        height: `${CARD_HEIGHT}px`,
                        backgroundColor: cardBg,
                        borderColor: isSelected
                          ? '#0F172A'
                          : isDirectPrereq
                          ? '#2563EB'
                          : isDirectUnlock
                          ? '#D97706'
                          : cardBorder,
                        color: cardText,
                        opacity: cardOpacity,
                      }}
                      className={`absolute z-20 rounded-xl border-2 p-2 text-left flex flex-col justify-between transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                        isSelected
                          ? 'ring-4 ring-slate-900/20 shadow-lg scale-[1.03] z-30'
                          : isDirectPrereq
                          ? 'ring-2 ring-blue-500/40 shadow-md z-25'
                          : isDirectUnlock
                          ? 'ring-2 ring-amber-500/40 shadow-md z-25'
                          : 'hover:shadow-md hover:-translate-y-0.5'
                      }`}
                    >
                      {/* Check Circle in top-right corner when Logrado */}
                      {status === 'logrado' && (
                        <span
                          aria-label="Curso aprobado"
                          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-600 text-white border-2 border-white flex items-center justify-center shadow-sm"
                        >
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}

                      {/* Course Name */}
                      <div className="text-[10.5px] font-bold leading-[1.18] line-clamp-3 pr-1">
                        {displayTitle}
                      </div>

                      {/* Chosen Block/Elective Sub-label + Credits */}
                      <div className="flex items-end justify-between gap-1 mt-auto pt-1">
                        <span className="text-[8.5px] font-semibold truncate opacity-85">
                          {subTitle
                            ? subTitle
                            : course.category === 'bloque'
                            ? 'Elegir 1 opción'
                            : course.department}
                        </span>
                        <span className="text-[9.5px] font-mono-tabular font-bold shrink-0 opacity-85">
                          ({displayCredits})
                        </span>
                      </div>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Zoom Controls in Bottom-Right Corner of Giant Rectangle: - 100% + */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between px-4 py-2 border-t border-slate-200/80 bg-slate-50/70"
      >
        <div className="text-[11px] text-slate-500 flex items-center gap-3 flex-wrap">
          <span>Haz clic en cualquier curso para marcar su estado o ver su ruta de requisitos.</span>
          {selectedCourse && (
            <span className="font-medium text-slate-700">
              <span className="inline-block w-2.5 h-0.5 bg-blue-600 align-middle mr-1" />
              Necesita
              <span className="inline-block w-2.5 h-0.5 bg-amber-600 align-middle ml-3 mr-1" />
              Abre
            </span>
          )}
        </div>

        <div className="inline-flex items-center gap-1 bg-white border border-slate-300 rounded-xl px-1.5 py-1 shadow-xs shrink-0">
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Reducir zoom"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomPercent(100)}
            title="Restablecer vista completa (100%)"
            className="px-2 text-xs font-mono-tabular font-semibold text-slate-800 hover:text-slate-950"
          >
            {zoomPercent}%
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Aumentar zoom"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Floating Course Popover */}
      {selectedCourse && popoverPos && (
        <CoursePopover
          course={selectedCourse}
          allCourses={courses}
          status={statuses[selectedCourse.id] || 'pendiente'}
          statuses={statuses}
          selectedBlockOptionId={selectedBlockOptions[selectedCourse.id]}
          selectedElectiveName={selectedElectives[selectedCourse.id]}
          completedCredits={completedCredits}
          plan={plan}
          faculty={faculty}
          position={popoverPos}
          onClose={() => onSelectCourse(null)}
          onChangeStatus={onChangeStatus}
          onSelectBlockOption={onSelectBlockOption}
          onSelectElective={onSelectElective}
          onJumpToCourse={(id) => onSelectCourse(id)}
        />
      )}
    </div>
  );
};
