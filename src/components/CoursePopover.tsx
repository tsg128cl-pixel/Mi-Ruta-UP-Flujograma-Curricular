import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  ArrowRight,
  AlertCircle,
  UserCheck,
  X,
  Lock,
  GripHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  Course,
  CourseStatus,
  FacultyId,
  PlanId,
} from '../types/curriculum';
import {
  CATEGORY_STYLES,
  ELECTIVE_CATALOG,
  FACULTY_COLORS,
} from '../data/curriculumData';

interface CoursePopoverProps {
  course: Course;
  allCourses: Course[];
  status: CourseStatus;
  statuses: Record<string, CourseStatus>;
  selectedBlockOptionId?: string;
  selectedElectiveName?: string;
  completedCredits: number;
  plan: PlanId;
  faculty: FacultyId;
  position: { left: number; top: number; placement: 'right' | 'left' };
  onClose: () => void;
  onChangeStatus: (courseId: string, status: CourseStatus) => void;
  onSelectBlockOption: (courseId: string, optionId: string) => void;
  onSelectElective: (courseId: string, electiveName: string) => void;
  onJumpToCourse: (courseId: string) => void;
}

export const CoursePopover: React.FC<CoursePopoverProps> = ({
  course,
  allCourses,
  status,
  statuses,
  selectedBlockOptionId,
  selectedElectiveName,
  completedCredits,
  plan,
  faculty,
  position,
  onClose,
  onChangeStatus,
  onSelectBlockOption,
  onSelectElective,
  onJumpToCourse,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ left: number; top: number }>({
    left: position.left,
    top: position.top,
  });
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
  } | null>(null);

  // Sync position and collapse details when switching to a different course
  useEffect(() => {
    setCoords({ left: position.left, top: position.top });
  }, [course.id, position.left, position.top]);

  useEffect(() => {
    setShowMoreInfo(false);
  }, [course.id]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds || !ds.dragging) return;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      const elWidth = dialogRef.current?.offsetWidth ?? 370;
      const elHeight = dialogRef.current?.offsetHeight ?? 480;
      const nextLeft = Math.max(
        8,
        Math.min(ds.origLeft + dx, window.innerWidth - elWidth - 8)
      );
      const nextTop = Math.max(
        8,
        Math.min(ds.origTop + dy, window.innerHeight - Math.min(elHeight, 120) - 8)
      );
      setCoords({ left: nextLeft, top: nextTop });
    };

    const handlePointerUp = () => {
      if (dragStateRef.current) {
        dragStateRef.current.dragging = false;
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Don't start drag when clicking the close button
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: coords.left,
      origTop: coords.top,
    };
  };

  const displayName =
    plan === '2022' && course.plan2022Name ? course.plan2022Name : course.name;
  const displayCode =
    plan === '2022' && course.plan2022Code ? course.plan2022Code : course.code;
  const displayCredits =
    plan === '2022' && course.plan2022Credits !== undefined
      ? course.plan2022Credits
      : course.credits;

  const unlocks = allCourses.filter((c) => c.prereqIds.includes(course.id));
  const prereqCourses = allCourses.filter((c) => course.prereqIds.includes(c.id));

  const chosenBlockOption = course.blockOptions?.find(
    (opt) => opt.id === selectedBlockOptionId
  );

  // Active accent color for the Llevando button based on course category + faculty
  const categoryAccent =
    course.category === 'carrera'
      ? FACULTY_COLORS[faculty]
      : CATEGORY_STYLES[course.category];

  const activeSummaryLogro = chosenBlockOption
    ? chosenBlockOption.summary
    : course.summary.logro;

  const activeProfessors = chosenBlockOption
    ? chosenBlockOption.professors
    : course.professors;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-label={`Detalles del curso ${displayName}`}
      onClick={(e) => e.stopPropagation()}
      style={{
        left: `${coords.left}px`,
        top: `${coords.top}px`,
      }}
      className="fixed z-50 w-[370px] max-w-[calc(100vw-24px)] max-h-[min(76vh,540px)] flex flex-col bg-white rounded-2xl border border-slate-300 shadow-2xl text-slate-800 overflow-hidden"
    >
      {/* Draggable Header */}
      <div
        onPointerDown={handleHeaderPointerDown}
        title="Arrastra para mover esta ventana"
        className="px-4 pt-3 pb-3 border-b border-slate-100 flex items-start justify-between gap-3 bg-slate-50/90 cursor-grab active:cursor-grabbing touch-none select-none"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400 mb-0.5">
            <GripHorizontal className="w-3.5 h-3.5" />
            <span>Arrastra para mover</span>
          </div>
          <h3 className="text-[16px] font-bold leading-snug text-slate-900">
            {displayName}
          </h3>
          <p className="text-xs text-slate-500 mt-1 font-mono-tabular">
            Ciclo {course.cycle} · {displayCredits} créditos
            {displayCode ? ` · Código ${displayCode}` : ''}
            {` · ${course.department}`}
          </p>
          {plan === '2027' && course.plan2022Name && (
            <p className="text-[11px] text-slate-400 mt-0.5">
              Equiv. Plan 2022: {course.plan2022Name}
              {course.plan2022Code ? ` (${course.plan2022Code})` : ''}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana del curso"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-4 overflow-y-auto custom-scrollbar space-y-4 text-sm">
        {/* Status Selector: Pendiente | Llevando | Logrado */}
        <div>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => onChangeStatus(course.id, 'pendiente')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                status === 'pendiente'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              Pendiente
            </button>
            <button
              type="button"
              onClick={() => onChangeStatus(course.id, 'llevando')}
              style={
                status === 'llevando'
                  ? {
                      backgroundColor: categoryAccent.strongBg,
                      color: categoryAccent.textOnStrong,
                      borderColor: categoryAccent.strongBorder,
                    }
                  : undefined
              }
              className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap border ${
                status === 'llevando'
                  ? 'shadow-sm'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              Llevando
            </button>
            <button
              type="button"
              onClick={() => onChangeStatus(course.id, 'logrado')}
              className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center justify-center gap-1 ${
                status === 'logrado'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              {status === 'logrado' && <Check className="w-3.5 h-3.5" />}
              Logrado
            </button>
          </div>
        </div>

        {/* Block Options (Single choice among square course cards) */}
        {course.blockOptions && course.blockOptions.length > 0 && (
          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-2.5">
            <div>
              <p className="text-xs font-bold text-slate-900">
                ¿Qué curso de este bloque llevaste o llevarás?
              </p>
              <p className="text-[11px] text-slate-600">
                Solo puedes elegir una opción para este bloque ({course.credits} cr.):
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {course.blockOptions.map((opt) => {
                const isSelected = selectedBlockOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectBlockOption(course.id, opt.id)}
                    className={`text-left p-2.5 rounded-xl border-2 transition-all flex flex-col justify-between min-h-[78px] ${
                      isSelected
                        ? 'bg-[#F5E9D3] border-[#9A6B2F] shadow-sm ring-2 ring-[#D6BC96]'
                        : 'bg-white border-slate-200 hover:border-amber-400'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="text-[11px] font-bold leading-tight text-slate-900">
                        {opt.name}
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-[#9A6B2F] border-[#9A6B2F] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5" />}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 font-mono-tabular">
                      <span>
                        {opt.department} · {opt.code}
                      </span>
                      {opt.summerOffered && (
                        <span className="text-amber-700 font-sans font-semibold">
                          Verano
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Elective Picker */}
        {course.isElectiveSlot && (
          <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2">
            <label
              htmlFor={`elective-select-${course.id}`}
              className="block text-xs font-bold text-slate-900"
            >
              Asignatura electiva elegida
            </label>
            <select
              id={`elective-select-${course.id}`}
              value={selectedElectiveName || ''}
              onChange={(e) => onSelectElective(course.id, e.target.value)}
              className="w-full px-2.5 py-2 text-xs bg-white border border-sky-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              <option value="">Selecciona un electivo sugerido...</option>
              {ELECTIVE_CATALOG.map((el) => (
                <option key={el.id} value={el.name}>
                  {el.name} ({el.department} · {el.credits} cr.)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Botón Más info para mostrar/ocultar detalles inferiores */}
        <button
          type="button"
          onClick={() => setShowMoreInfo((prev) => !prev)}
          aria-expanded={showMoreInfo}
          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>{showMoreInfo ? 'Menos info' : 'Más info'}</span>
          {showMoreInfo ? (
            <ChevronUp className="w-4 h-4 text-slate-600" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-600" />
          )}
        </button>

        {showMoreInfo && (
          <div className="space-y-4 pt-1">
            {/* Necesita (Requisitos) */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-900">Necesita</h4>
          {prereqCourses.length === 0 && !course.minCreditsRequired ? (
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <AlertCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{course.prereqText}</span>
            </div>
          ) : (
            <div className="space-y-1.5">
              {prereqCourses.map((req) => {
                const isMet = statuses[req.id] === 'logrado';
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => onJumpToCourse(req.id)}
                    className="w-full flex items-center justify-between gap-2 text-left text-xs px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                      {isMet ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      )}
                      {plan === '2022' && req.plan2022Name ? req.plan2022Name : req.name}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      Ciclo {req.cycle}
                    </span>
                  </button>
                );
              })}
              {(course.minCreditsRequired || course.altCreditsRequired) && (
                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                  <Check
                    className={`w-3.5 h-3.5 shrink-0 ${
                      completedCredits >=
                      (course.minCreditsRequired || course.altCreditsRequired || 0)
                        ? 'text-emerald-600'
                        : 'text-slate-300'
                    }`}
                  />
                  <span>
                    {course.minCreditsRequired
                      ? `Mínimo ${course.minCreditsRequired} créditos aprobados (llevas ${completedCredits})`
                      : `Alternativa: ${course.altCreditsRequired} créditos aprobados (llevas ${completedCredits})`}
                  </span>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Abre */}
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold text-slate-900">Abre</h4>
          {unlocks.length === 0 ? (
            <p className="text-xs text-slate-500">
              Curso terminal de malla (no desbloquea cursos posteriores obligatorios).
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {unlocks.map((target) => (
                <button
                  key={target.id}
                  type="button"
                  onClick={() => onJumpToCourse(target.id)}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 transition-colors"
                >
                  <ArrowRight className="w-3 h-3 text-amber-700 shrink-0" />
                  <span>
                    {plan === '2022' && target.plan2022Name
                      ? target.plan2022Name
                      : target.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Qué se ve en este curso */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-slate-500" />
            Qué se ve en este curso
          </h4>
          <p className="text-xs leading-relaxed text-slate-700">
            <strong className="text-slate-900">Logro: </strong>
            {activeSummaryLogro}
          </p>
          {!chosenBlockOption && (
            <>
              <p className="text-xs leading-relaxed text-slate-700">
                <strong className="text-slate-900">Contenidos: </strong>
                {course.summary.contenidos}
              </p>
              <p className="text-xs leading-relaxed text-slate-700">
                <strong className="text-slate-900">Competencias: </strong>
                {course.summary.competencias}
              </p>
            </>
          )}
          <p className="text-[11px] text-slate-400">
            Horas semanales: {course.theoryHours}h teoría · {course.practiceHours}h práctica
          </p>
        </div>

        {/* Profesores y Horarios */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-slate-500" />
            Profesores que lo dictan y horario
          </h4>
          <div className="space-y-1.5">
            {activeProfessors.map((prof, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/70"
              >
                <span className="font-medium text-slate-800">{prof.name}</span>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-mono-tabular shrink-0">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {prof.schedule}
                </span>
              </div>
            ))}
          </div>
        </div>
          </div>
        )}
      </div>
    </div>
  );
};
