import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { MOTIVATIONAL_QUOTES } from '../data/curriculumData';
import { LabUpOctopus } from './LabUpOctopus';

interface OctopusMascotProps {
  customQuote?: string | null;
  celebrateKey?: number;
}

export const OctopusMascot: React.FC<OctopusMascotProps> = ({
  customQuote = null,
  celebrateKey = 0,
}) => {
  // Pick a fresh motivational quote on every page reload without repeating the previous one
  const reloadQuote = useMemo(() => {
    const key = 'mirutaup_last_quote_idx';
    let prevIdx = -1;
    try {
      const saved = sessionStorage.getItem(key);
      if (saved !== null) prevIdx = parseInt(saved, 10);
    } catch {
      // Ignore storage access errors
    }

    const candidates = MOTIVATIONAL_QUOTES.map((_, idx) => idx).filter(
      (idx) => idx !== prevIdx
    );
    const chosenIdx =
      candidates[Math.floor(Math.random() * candidates.length)] ?? 0;

    try {
      sessionStorage.setItem(key, String(chosenIdx));
    } catch {
      // Ignore storage access errors
    }

    return MOTIVATIONAL_QUOTES[chosenIdx];
  }, []);

  const activeQuote = customQuote || reloadQuote;

  return (
    <motion.div
      key={celebrateKey}
      initial={{ opacity: 0, scale: 0.85, y: -16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex items-start gap-3 select-none pointer-events-auto"
    >
      {/* Comic Speech Bubble (kept right-side up for clear reading) */}
      <motion.div
        initial={{ scale: 0.94 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.25 }}
        className="relative mt-4 max-w-[245px] bg-white border-2 border-slate-900 rounded-2xl px-4 py-3 shadow-[3px_3px_0px_#0F172A]"
      >
        <p className="text-xs font-semibold leading-snug text-slate-900">
          {activeQuote}
        </p>
        {/* Comic bubble pointer tail toward the upside-down Lab UP octopus */}
        <svg
          width="22"
          height="16"
          viewBox="0 0 22 16"
          className="absolute -right-[18px] top-6"
          aria-hidden="true"
        >
          <path
            d="M0 2 L20 9 L0 14 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="-2" y="3" width="4" height="10" fill="#FFFFFF" />
        </svg>
      </motion.div>

      {/* Exact Lab UP Octopus Mascot (from attached image), oriented upside down ("de cabeza") hugging the flowchart */}
      <motion.div
        initial={{ rotate: -30 }}
        animate={{ rotate: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="-mt-8 relative z-20"
        aria-label="Pulpo Lab UP mascota de cabeza"
      >
        <LabUpOctopus size={162} upsideDown className="drop-shadow-md" />
      </motion.div>
    </motion.div>
  );
};
