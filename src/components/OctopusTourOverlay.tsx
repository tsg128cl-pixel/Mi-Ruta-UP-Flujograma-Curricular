import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { LabUpOctopus } from './LabUpOctopus';

interface OctopusTourOverlayProps {
  onFinishTour: () => void;
}

const TOUR_STEPS: {
  title: string;
  text: string;
  pointingTo: 'left' | 'right' | 'down' | 'up';
}[] = [
  {
    title: '1. Tu malla completa',
    text: 'Aquí ves todos tus cursos ordenados desde el Ciclo 0 hasta el Ciclo 10, divididos en Formación General y Profesional.',
    pointingTo: 'left',
  },
  {
    title: '2. Marca cada curso',
    text: 'Haz clic en cualquier curso para abrir su ventana: presiona Pendiente, Llevando o Logrado (y en Bloques elige 1 sola opción).',
    pointingTo: 'right',
  },
  {
    title: '3. Rutas y requisitos',
    text: 'Al tocar un curso se encienden las líneas: en azul verás lo que necesita y en ámbar los nuevos cursos que abre.',
    pointingTo: 'left',
  },
  {
    title: '4. Leyenda, créditos y tema',
    text: 'Abajo tienes la Leyenda y el buscador de cursos; arriba ves tu barra de créditos y el botón Tema para cambiar colores.',
    pointingTo: 'down',
  },
];

export const OctopusTourOverlay: React.FC<OctopusTourOverlayProps> = ({
  onFinishTour,
}) => {
  // 'cover' -> 'explaining' -> 'descending'
  const [phase, setPhase] = useState<'cover' | 'explaining' | 'descending'>(
    'cover'
  );
  const [stepIdx, setStepIdx] = useState(0);

  // Pull back from centered face cover after a brief beat
  useEffect(() => {
    const t = setTimeout(() => {
      setPhase('explaining');
    }, 620);
    return () => clearTimeout(t);
  }, []);

  const handleNext = () => {
    if (stepIdx < TOUR_STEPS.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      triggerSlowDescent();
    }
  };

  // Slow graceful descent to bottom-right with a motivational phrase
  const triggerSlowDescent = () => {
    setPhase('descending');
    setTimeout(() => {
      onFinishTour();
    }, 2600);
  };

  const currentStep = TOUR_STEPS[stepIdx];

  return (
    <div
      className="fixed inset-0 z-[120] pointer-events-auto flex items-center justify-center"
      aria-live="polite"
    >
      {/* Seamless backdrop: starts as #B36FE6 Lab UP octopus cover, pulls back gently */}
      <motion.div
        initial={{ opacity: 1, backgroundColor: '#B36FE6' }}
        animate={{
          opacity:
            phase === 'cover' ? 1 : phase === 'explaining' ? 0.35 : 0,
          backgroundColor: phase === 'cover' ? '#B36FE6' : '#EFEBF8',
        }}
        transition={{ duration: phase === 'descending' ? 1.2 : 0.55 }}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Animated Lab UP Octopus: pulls back from centered face ('45% 36%'), points with arms, then slowly descends */}
      <motion.div
        initial={{ scale: 11.5, x: 0, y: 0, rotate: 0 }}
        animate={
          phase === 'cover'
            ? { scale: 11.5, x: 0, y: 0, rotate: 0 }
            : phase === 'explaining'
            ? { scale: 1, x: 0, y: -20, rotate: 0 }
            : {
                scale: [1, 1.04, 0.88],
                x: ['0vw', '18vw', '34vw'],
                y: ['-20px', '12vh', '34vh'],
                rotate: [0, 360, 540],
                opacity: [1, 1, 0.92],
              }
        }
        transition={
          phase === 'descending'
            ? { duration: 2.55, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.65, ease: [0.16, 1, 0.3, 1] }
        }
        style={{ transformOrigin: phase === 'cover' ? '45% 36%' : 'center center' }}
        className="relative z-10 flex flex-col sm:flex-row items-center gap-4 px-4"
      >
        {/* Exact Lab UP Octopus pointing with its arms during tutorial */}
        <motion.div
          animate={
            phase === 'explaining'
              ? { y: [0, -7, 0], rotate: [-2, 2, -2] }
              : undefined
          }
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="shrink-0"
        >
          <LabUpOctopus
            size={196}
            pointingTo={phase === 'explaining' ? currentStep.pointingTo : null}
            className="drop-shadow-xl"
          />
        </motion.div>

        {/* Explanation Speech Bubble during 'explaining' */}
        {phase === 'explaining' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="w-[330px] sm:w-[375px] bg-white border-2 border-slate-900 rounded-2xl p-4 shadow-[5px_5px_0px_#0F172A] text-slate-900"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-bold text-[#0057FF]">
                {currentStep.title}
              </span>
              <span className="text-[11px] font-mono-tabular text-slate-400">
                {stepIdx + 1} / {TOUR_STEPS.length}
              </span>
            </div>

            <p className="text-sm font-medium leading-relaxed text-slate-800">
              {currentStep.text}
            </p>

            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={triggerSlowDescent}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                Saltar guía
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 rounded-xl bg-[#0B2545] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {stepIdx < TOUR_STEPS.length - 1 ? (
                  <>
                    <span>Siguiente</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <span>¡A empezar!</span>
                    <Check className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Motivational Speech Bubble shown smoothly as the octopus slowly descends to the bottom */}
      {phase === 'descending' && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.92 }}
          animate={{ opacity: [0, 1, 1, 0], y: [0, 8, 12, 16], scale: 1 }}
          transition={{ duration: 2.5, times: [0, 0.18, 0.85, 1] }}
          className="fixed bottom-16 right-6 sm:right-52 z-[130] max-w-[270px] bg-white border-2 border-slate-900 rounded-2xl px-4 py-3 shadow-[4px_4px_0px_#0F172A] pointer-events-none"
        >
          <p className="text-xs font-bold leading-snug text-slate-900">
            ¡Confío en ti! Estaré aquí abajo animándote mientras armas tu ruta en la UP.
          </p>
        </motion.div>
      )}
    </div>
  );
};
