import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search, Check, RotateCcw } from 'lucide-react';
import {
  Course,
  CourseCategory,
  CourseStatus,
  FacultyId,
  LegendStatusFilter,
  PlanId,
} from '../types/curriculum';
import { CATEGORY_STYLES, FACULTY_COLORS } from '../data/curriculumData';

interface LegendPanelProps {
  courses: Course[];
  statuses: Record<string, CourseStatus>;
  availableCourseIds: Set<string>;
  statusFilter: LegendStatusFilter;
  categoryFilter: CourseCategory | null;
  plan: PlanId;
  faculty: FacultyId;
  onChangeStatusFilter: (filter: LegendStatusFilter) => void;
  onChangeCategoryFilter: (cat: CourseCategory | null) => void;
  onSelectCourse: (courseId: string) => void;
}

export const LegendPanel: React.FC<LegendPanelProps> = ({
  courses,
  statuses,
  availableCourseIds,
  statusFilter,
  categoryFilter,
  plan,
  faculty,
  onChangeStatusFilter,
  onChangeCategoryFilter,
  onSelectCourse,
}) => {
  // Starts open by default as specified ("tiene una flechita hacia arriba como para cerrarla pero ya está abierta")
  const [isOpen, setIsOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      const name =
        plan === '2022' && c.plan2022Name ? c.plan2022Name : c.name;
      const code =
        plan === '2022' && c.plan2022Code ? c.plan2022Code : c.code || '';

      const matchesSearch =
        !q ||
        name.toLowerCase().includes(q) ||
        code.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q);

      const status = statuses[c.id] || 'pendiente';
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'aprobado' && status === 'logrado') ||
        (statusFilter === 'llevando' && status === 'llevando') ||
        (statusFilter === 'disponible' && availableCourseIds.has(c.id));

      const matchesCategory =
        categoryFilter === null || c.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [
    courses,
    searchQuery,
    statusFilter,
    categoryFilter,
    statuses,
    availableCourseIds,
    plan,
  ]);

  const careerStyle = FACULTY_COLORS[faculty];

  const categoryButtons: {
    id: CourseCategory;
    label: string;
    bg: string;
    border: string;
    text: string;
  }[] = [
    {
      id: 'obligatorio',
      label: 'Obligatorios',
      bg: CATEGORY_STYLES.obligatorio.strongBg,
      border: CATEGORY_STYLES.obligatorio.strongBorder,
      text: CATEGORY_STYLES.obligatorio.textOnStrong,
    },
    {
      id: 'carrera',
      label: 'Carrera',
      bg: careerStyle.strongBg,
      border: careerStyle.strongBorder,
      text: careerStyle.textOnStrong,
    },
    {
      id: 'bloque',
      label: 'Bloques',
      bg: CATEGORY_STYLES.bloque.strongBg,
      border: CATEGORY_STYLES.bloque.strongBorder,
      text: CATEGORY_STYLES.bloque.textOnStrong,
    },
    {
      id: 'electivo',
      label: 'Electivos',
      bg: CATEGORY_STYLES.electivo.strongBg,
      border: CATEGORY_STYLES.electivo.strongBorder,
      text: CATEGORY_STYLES.electivo.textOnStrong,
    },
  ];

  const hasFilter =
    statusFilter !== 'all' || categoryFilter !== null || searchQuery.trim() !== '';

  return (
    <div className="w-full max-w-[660px] bg-white rounded-2xl border-2 border-slate-300/90 shadow-md overflow-hidden">
      {/* Header Toggle Button */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setIsOpen((o) => !o)}
          aria-expanded={isOpen}
          className="flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-slate-700 transition-colors cursor-pointer"
        >
          <span>Leyenda</span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-600" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-600" />
          )}
        </button>

        {hasFilter && (
          <button
            type="button"
            onClick={() => {
              onChangeStatusFilter('all');
              onChangeCategoryFilter(null);
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 px-2 py-1 rounded-lg hover:bg-slate-200/70 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Limpiar filtros
          </button>
        )}
      </div>

      {isOpen && (
        <div className="p-4 space-y-3.5">
          {/* Row 1: Aprobado | Llevando | Disponible */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'aprobado', label: 'Aprobado' },
                { id: 'llevando', label: 'Llevando' },
                { id: 'disponible', label: 'Disponible' },
              ] as const
            ).map((btn) => {
              const active = statusFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() =>
                    onChangeStatusFilter(active ? 'all' : btn.id)
                  }
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* Row 2: Obligatorios | Carrera | Bloques | Electivos */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {categoryButtons.map((cat) => {
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      onChangeCategoryFilter(active ? null : cat.id)
                    }
                    style={{
                      backgroundColor: cat.bg,
                      borderColor: active ? '#0F172A' : cat.border,
                      color: cat.text,
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer whitespace-nowrap ${
                      active ? 'ring-2 ring-slate-900/25 scale-[1.02]' : 'opacity-95 hover:opacity-100'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500">
              Colores de carrera por facultad: Ingeniería amarillo · Derecho rojo · Economía y Finanzas verde · Ciencias Empresariales azul.
            </p>
          </div>

          {/* Row 3: Buscar curso + Course List (closed by default, opens when searching or filtering) */}
          <div className="space-y-2 pt-1 border-t border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar curso por nombre, código o departamento..."
                aria-label="Buscar curso"
                className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-bold px-1"
                >
                  ×
                </button>
              )}
            </div>

            {(searchQuery.trim().length > 0 ||
              statusFilter !== 'all' ||
              categoryFilter !== null) && (
              <div className="max-h-48 overflow-y-auto custom-scrollbar border border-slate-200 rounded-xl divide-y divide-slate-100 bg-slate-50/40">
                {filteredCourses.length === 0 ? (
                  <div className="p-3 text-xs text-slate-500 text-center">
                    No se encontraron cursos con ese filtro.
                  </div>
                ) : (
                  filteredCourses.map((c) => {
                    const st = statuses[c.id] || 'pendiente';
                    const name =
                      plan === '2022' && c.plan2022Name ? c.plan2022Name : c.name;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onSelectCourse(c.id)}
                        className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-white transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-800 truncate">
                            {name}
                          </div>
                          <div className="text-[10.5px] text-slate-500 font-mono-tabular">
                            Ciclo {c.cycle} · {c.credits} cr. · {c.department}
                          </div>
                        </div>
                        <span
                          className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-md shrink-0 flex items-center gap-1 ${
                            st === 'logrado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : st === 'llevando'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-slate-200/70 text-slate-600'
                          }`}
                        >
                          {st === 'logrado' && <Check className="w-3 h-3" />}
                          {st === 'logrado'
                            ? 'Logrado'
                            : st === 'llevando'
                            ? 'Llevando'
                            : 'Pendiente'}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
