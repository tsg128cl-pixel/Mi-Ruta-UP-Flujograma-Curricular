import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, User, X } from 'lucide-react';
import { LabUpOctopus } from './LabUpOctopus';

interface StartScreenProps {
  initialInput?: string;
  onCompleteTransition: (enteredValue: string) => void;
}

const CREDITS_ROW_1 = [
  { name: 'William Quispe', role: 'CREADOR' },
  { name: 'Hade Ramirez', role: 'CREADORA' },
  { name: 'Daira López', role: 'CREADORA' },
  { name: 'Rafael Rozas', role: 'CREADOR' },
  { name: 'Andrea Cruz', role: 'CREADORA' },
];

const CREDITS_ROW_2 = [
  { name: 'Edgar Cuadros', role: 'REUP' },
  { name: 'Nicole Castro', role: 'PMO' },
  { name: 'Alex Quispe', role: 'PMO' },
  { name: 'Andrea Marreros', role: 'PMO' },
  { name: 'Franco Gonzáles', role: 'GDP' },
];

export const StartScreen: React.FC<StartScreenProps> = ({
  initialInput = '',
  onCompleteTransition,
}) => {
  const [inputVal, setInputVal] = useState(initialInput);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLeaving) return;
    setIsLeaving(true);
    // Octopus releases hug, centers its face on the viewport, and zooms up to cover the whole screen
    setTimeout(() => {
      onCompleteTransition(inputVal.trim());
    }, 1100);
  };

  return (
    <div className="min-h-screen w-full bg-[#EFEBF8] relative overflow-hidden flex flex-col justify-between px-4 sm:px-8 py-5 text-slate-900 select-none">
      {/* Edge Geometric Pixel Blocks & Subtle Line-Art Doodles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute top-0 left-0 w-12 h-14 bg-[#E6CFA7]" />
        <div className="absolute top-[28%] left-0 w-9 h-12 bg-[#D946EF]" />
        <div className="absolute top-[33%] left-7 w-5 h-5 bg-[#00FF29]" />
        <div className="absolute top-[40%] left-0 w-6 h-8 bg-[#0047FF]" />
        <div className="absolute bottom-[16%] left-0 w-9 h-24 bg-[#C4B5FD]" />

        <div className="absolute top-[13%] right-0 w-12 h-14 bg-[#0047FF]" />
        <div className="absolute top-[47%] right-0 w-8 h-9 bg-[#67E8F9]" />
        <div className="absolute bottom-[10%] right-0 w-11 h-28 bg-[#00FF29]" />

        <svg
          width="115"
          height="115"
          viewBox="0 0 90 90"
          fill="none"
          className="absolute top-20 left-2 opacity-35 text-slate-400"
        >
          <circle cx="45" cy="36" r="24" stroke="currentColor" strokeWidth="2.5" />
          <ellipse cx="45" cy="36" rx="11" ry="24" stroke="currentColor" strokeWidth="2" />
          <line x1="21" y1="36" x2="69" y2="36" stroke="currentColor" strokeWidth="2" />
          <path d="M24 58 C34 68, 56 68, 66 58" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>

        <svg
          width="110"
          height="110"
          viewBox="0 0 90 90"
          fill="none"
          className="absolute top-[24%] right-0 opacity-35 text-slate-400"
        >
          <rect x="26" y="34" width="52" height="36" rx="4" stroke="currentColor" strokeWidth="2.4" />
          <path d="M52 14 C60 22, 62 34, 57 45 L47 45 C42 34, 44 22, 52 14 Z" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="52" cy="28" r="3.5" stroke="currentColor" strokeWidth="2" />
        </svg>

        <svg
          width="115"
          height="115"
          viewBox="0 0 90 90"
          fill="none"
          className="absolute bottom-2 left-2 opacity-35 text-slate-400"
        >
          <path d="M40 16 C50 28, 52 46, 46 62 L34 62 C28 46, 30 28, 40 16 Z" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="40" cy="36" r="5" stroke="currentColor" strokeWidth="2" />
          <path d="M34 54 L23 65 L34 62" stroke="currentColor" strokeWidth="2" />
          <path d="M46 54 L57 65 L46 62" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>

      {/* Top Header: —— Lab UP + REUP Ingeniería —— and RE UP Badge */}
      <header className="relative z-10 flex items-center justify-center pt-1">
        <div className="flex items-center gap-3 sm:gap-5 text-slate-800">
          <span className="hidden sm:block w-24 md:w-36 h-[1.5px] bg-slate-700" />
          <h2 className="text-base sm:text-xl font-semibold tracking-tight text-slate-800">
            Lab UP + REUP Ingeniería
          </h2>
          <span className="hidden sm:block w-24 md:w-36 h-[1.5px] bg-slate-700" />
        </div>

        {/* RE UP Badge Top Right */}
        <div className="absolute right-0 top-0 w-14 h-14 sm:w-16 sm:h-16 rounded-xl border-2 border-slate-900 bg-white/85 flex items-center justify-center shadow-xs">
          <div className="w-11 h-10 rounded-full border-2 border-slate-900 flex flex-col items-center justify-center leading-none font-bold text-xs text-slate-900">
            <span>RE</span>
            <span>UP</span>
          </div>
        </div>
      </header>

      {/* Side Horizontal Disclaimer Button (positioned cleanly at the right side) */}
      <div className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-40">
        <button
          type="button"
          onClick={() => setShowDisclaimer((s) => !s)}
          className="px-4 py-2 bg-white border-2 border-slate-900 rounded-xl shadow-[3px_3px_0px_#0F172A] text-xs font-bold text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          * Disclaimer
        </button>

        {showDisclaimer && (
          <div className="absolute right-0 bottom-full mb-2.5 w-72 bg-white border-2 border-slate-900 rounded-2xl p-3.5 shadow-2xl text-xs text-slate-700 leading-relaxed">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-bold text-slate-900">Aviso académico</span>
              <button
                type="button"
                onClick={() => setShowDisclaimer(false)}
                aria-label="Cerrar disclaimer"
                className="p-0.5 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            Herramienta referencial elaborada por estudiantes de Lab UP + REUP Ingeniería para visualizar la malla curricular de la Universidad del Pacífico. Verifica siempre tu matrícula oficial en la plataforma DAAR.
          </div>
        )}
      </div>

      {/* Centered Viewport Face-Zoom Transition when leaving */}
      {isLeaving && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 1] }}
            transition={{ duration: 1.08, times: [0, 0.72, 1] }}
            className="absolute inset-0 bg-[#B36FE6]"
          />
          <motion.div
            initial={{ x: -160, y: -40, scale: 1, rotate: 0 }}
            animate={{
              x: [-160, 0, 0],
              y: [-40, 0, 0],
              scale: [1, 1.55, 11.5],
              rotate: [0, 360, 360],
            }}
            transition={{
              duration: 1.08,
              times: [0, 0.38, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: '45% 36%' }}
            className="relative z-10"
          >
            <LabUpOctopus size={220} />
          </motion.div>
        </div>
      )}

      {/* Center Hero: Centered & Crisp "Mi ruta UP" + "Usuario" box + Lab UP Octopus hugging */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center py-6">
        <div className="relative w-full max-w-[460px] mx-auto mt-10">
          {/* Idle Lab UP Octopus hugging the top-left of the centered card */}
          {!isLeaving && (
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-24 -left-14 sm:-left-20 z-10 pointer-events-none"
            >
              <LabUpOctopus size={210} />
            </motion.div>
          )}

          {/* Centered, Clear & Bright "Mi ruta UP" Title Box */}
          <div className="relative z-20 mx-auto w-full bg-[#FFFDF2] border-2 border-slate-900 rounded-2xl px-8 py-8 shadow-[5px_5px_0px_rgba(15,23,42,0.14)] flex items-center justify-center text-center">
            <div className="flex items-center justify-center gap-3 sm:gap-4">
              <svg width="26" height="36" viewBox="0 0 26 36" fill="none" aria-hidden="true">
                <path d="M22 6 C14 4, 8 7, 10 11 C13 14, 20 10, 22 6 Z" fill="#0057FF" stroke="#0F172A" strokeWidth="1.5" />
                <path d="M18 18 C8 16, 2 18, 4 22 C7 25, 14 22, 18 18 Z" fill="#0057FF" stroke="#0F172A" strokeWidth="1.5" />
                <path d="M22 29 C14 27, 8 30, 11 33 C15 35, 20 32, 22 29 Z" fill="#0057FF" stroke="#0F172A" strokeWidth="1.5" />
              </svg>

              <h1 className="font-display-formal text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0057FF] leading-none">
                Mi ruta UP
              </h1>

              <svg width="26" height="36" viewBox="0 0 26 36" fill="none" aria-hidden="true">
                <path d="M4 6 C12 4, 18 7, 16 11 C13 14, 6 10, 4 6 Z" fill="#0057FF" stroke="#0F172A" strokeWidth="1.5" />
                <path d="M8 18 C18 16, 24 18, 22 22 C19 25, 12 22, 8 18 Z" fill="#0057FF" stroke="#0F172A" strokeWidth="1.5" />
                <path d="M4 29 C12 27, 18 30, 15 33 C11 35, 6 32, 4 29 Z" fill="#0057FF" stroke="#0F172A" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          {/* Centered White Input Box: Person icon + "Usuario" */}
          <form
            onSubmit={handleSubmit}
            className="relative z-30 -mt-3 mx-auto w-[90%] max-w-[380px] bg-white border-2 border-slate-900 rounded-xl px-3.5 py-2.5 flex items-center gap-3 shadow-md"
          >
            <div className="w-9 h-9 rounded-full bg-[#7DD3FC]/40 border-2 border-slate-900 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-[#0369A1]" />
            </div>
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Usuario"
              aria-label="Usuario"
              className="flex-1 min-w-0 text-sm sm:text-base font-medium text-slate-800 placeholder:text-slate-500 bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLeaving}
              aria-label="Ingresar a mi malla"
              className="px-3.5 py-1.5 rounded-lg bg-[#0057FF] hover:bg-[#0044CC] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-60"
            >
              <span>Entrar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </main>

      {/* Bottom Footer inside Dark Blue Rectangle with White Text & Title "Nosotros" */}
      <footer className="relative z-10 max-w-4xl mx-auto w-full pb-1 pt-3">
        <div className="bg-[#0B2545] text-white rounded-2xl px-6 py-4 shadow-lg border border-white/10">
          <h3 className="text-center text-sm font-bold tracking-wide uppercase text-sky-200 mb-3">
            Nosotros
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-y-3 gap-x-4 text-center sm:text-left">
            {CREDITS_ROW_1.map((p) => (
              <div key={p.name}>
                <div className="text-xs sm:text-sm font-semibold text-white">
                  {p.name}
                </div>
                <div className="text-[10.5px] font-medium tracking-wider text-sky-200/80 uppercase">
                  {p.role}
                </div>
              </div>
            ))}
            {CREDITS_ROW_2.map((p) => (
              <div key={p.name}>
                <div className="text-xs sm:text-sm font-semibold text-white">
                  {p.name}
                </div>
                <div className="text-[10.5px] font-medium tracking-wider text-sky-200/80 uppercase">
                  {p.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};
