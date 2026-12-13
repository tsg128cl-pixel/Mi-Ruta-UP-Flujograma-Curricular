import React from 'react';
import { motion } from 'motion/react';

interface LabUpOctopusProps {
  className?: string;
  size?: number;
  upsideDown?: boolean;
  pointingTo?: 'up' | 'down' | 'left' | 'right' | null;
}

/**
 * Faithful vector illustration of the official Lab UP purple octopus mascot
 * matching WhatsApp_Image_2026-12-11_at_10.17.16_PM_16c25bc9.jpeg.
 */
export const LabUpOctopus: React.FC<LabUpOctopusProps> = ({
  className = '',
  size = 180,
  upsideDown = false,
  pointingTo = null,
}) => {
  // Subtle directional rotation/extension on the pointing arms during tutorial steps
  const rightArmAnim =
    pointingTo === 'up'
      ? { rotate: -28, x: 4, y: -12 }
      : pointingTo === 'right'
      ? { rotate: 12, x: 14, y: -2 }
      : pointingTo === 'down'
      ? { rotate: 42, x: 4, y: 12 }
      : { rotate: 0, x: 0, y: 0 };

  const leftArmAnim =
    pointingTo === 'left'
      ? { rotate: 24, x: -12, y: -6 }
      : pointingTo === 'up'
      ? { rotate: 46, x: -4, y: -14 }
      : pointingTo === 'down'
      ? { rotate: -22, x: -4, y: 10 }
      : { rotate: 0, x: 0, y: 0 };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g transform={upsideDown ? 'rotate(180 120 120)' : undefined}>
        {/* Back / Upper-right raised swirling tentacle (animates when pointing right/up/down) */}
        <motion.g
          animate={rightArmAnim}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: '142px 116px' }}
        >
          <path
            d="M142 122 C164 126, 198 118, 206 94 C213 74, 194 56, 174 64 C160 70, 158 88, 172 94 C180 97, 188 88, 184 82 C180 77, 173 82, 177 86 C188 84, 192 98, 180 106 C166 114, 148 112, 136 108 Z"
            fill="#B36FE6"
            stroke="#17134A"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M198 92 C202 78, 190 65, 176 70 C168 74, 168 85, 177 88 C184 88, 188 98, 178 104 C190 102, 196 97, 198 92 Z"
            fill="#F5C99B"
            fillOpacity="0.88"
          />
          <ellipse cx="192" cy="80" rx="4" ry="2.6" transform="rotate(-35 192 80)" fill="#B36FE6" stroke="#17134A" strokeWidth="1.8" />
          <ellipse cx="182" cy="100" rx="4.2" ry="2.5" transform="rotate(-15 182 100)" fill="#B36FE6" stroke="#17134A" strokeWidth="1.8" />
        </motion.g>

        {/* Left upper-side curling tentacle (animates when pointing left/up/down) */}
        <motion.g
          animate={leftArmAnim}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: '84px 132px' }}
        >
          <path
            d="M84 126 C64 114, 42 120, 34 140 C26 162, 42 184, 64 180 C80 177, 86 160, 76 150 C69 143, 58 148, 61 156 C63 161, 70 159, 68 155 C60 158, 52 150, 56 140 C61 130, 76 132, 88 138 Z"
            fill="#B36FE6"
            stroke="#17134A"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M42 144 C36 158, 46 174, 62 173 C52 169, 47 156, 52 142 C48 140, 44 141, 42 144 Z"
            fill="#F5C99B"
            fillOpacity="0.88"
          />
          <ellipse cx="47" cy="156" rx="4.2" ry="2.6" transform="rotate(60 47 156)" fill="#B36FE6" stroke="#17134A" strokeWidth="1.8" />
          <ellipse cx="60" cy="171" rx="4" ry="2.4" transform="rotate(10 60 171)" fill="#B36FE6" stroke="#17134A" strokeWidth="1.8" />
        </motion.g>

        {/* Lower-left curled tentacles */}
        <path
          d="M96 156 C78 166, 62 182, 68 198 C74 212, 94 212, 104 198 C110 190, 102 180, 94 186 C89 190, 92 197, 97 195 C88 200, 78 194, 82 183 C86 174, 98 168, 108 164 Z"
          fill="#B36FE6"
          stroke="#17134A"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M73 196 C77 205, 92 206, 100 197 C91 200, 81 198, 79 190 Z"
          fill="#F5C99B"
          fillOpacity="0.85"
        />
        <ellipse cx="86" cy="200" rx="3.8" ry="2.3" fill="#B36FE6" stroke="#17134A" strokeWidth="1.7" />

        {/* Center-bottom curled tentacle */}
        <path
          d="M126 164 C112 176, 106 196, 118 208 C128 218, 148 214, 152 198 C155 186, 144 178, 136 184 C131 188, 134 196, 140 193 C133 199, 124 196, 126 185 C128 176, 138 170, 144 166 Z"
          fill="#B36FE6"
          stroke="#17134A"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M122 203 C130 211, 145 208, 148 198 C141 203, 130 203, 126 196 Z"
          fill="#F5C99B"
          fillOpacity="0.85"
        />
        <ellipse cx="136" cy="205" rx="3.8" ry="2.3" fill="#B36FE6" stroke="#17134A" strokeWidth="1.7" />

        {/* Long sweeping bottom-right tentacle */}
        <path
          d="M150 140 C176 146, 206 166, 204 194 C202 216, 174 224, 156 210 C148 203, 154 192, 164 196 C172 200, 182 196, 182 186 C182 170, 162 158, 142 154 Z"
          fill="#B36FE6"
          stroke="#17134A"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M196 192 C194 210, 174 216, 160 206 C174 210, 188 202, 190 186 C191 174, 178 162, 164 156 C182 162, 198 175, 196 192 Z"
          fill="#F5C99B"
          fillOpacity="0.9"
        />
        <ellipse cx="189" cy="182" rx="4.2" ry="2.6" transform="rotate(70 189 182)" fill="#B36FE6" stroke="#17134A" strokeWidth="1.8" />
        <ellipse cx="182" cy="203" rx="4.4" ry="2.6" transform="rotate(20 182 203)" fill="#B36FE6" stroke="#17134A" strokeWidth="1.8" />

        {/* Central Body & Tilted Lab UP Head */}
        <path
          d="M84 128 C72 108, 60 88, 64 66 C68 42, 92 30, 118 36 C140 42, 152 62, 146 88 C144 98, 150 108, 158 118 C166 130, 162 154, 142 164 C122 174, 96 170, 84 152 C76 142, 78 134, 84 128 Z"
          fill="#B36FE6"
          stroke="#17134A"
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Subtle violet belly shading */}
        <ellipse
          cx="120"
          cy="146"
          rx="30"
          ry="16"
          fill="#9D4EDD"
          fillOpacity="0.35"
        />

        {/* Glossy forehead highlight on top-right of head (exact detail from photo) */}
        <path
          d="M114 48 C124 48, 134 54, 137 64"
          stroke="#F5E9FF"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="106" cy="48" r="2.6" fill="#F5E9FF" />

        {/* Tilted Left & Right Dark Navy Eyes */}
        <ellipse
          cx="90"
          cy="94"
          rx="4.2"
          ry="6.6"
          transform="rotate(-28 90 94)"
          fill="#17134A"
        />
        <ellipse
          cx="126"
          cy="74"
          rx="4.2"
          ry="6.6"
          transform="rotate(-28 126 74)"
          fill="#17134A"
        />

        {/* Tilted Golden-Yellow Oval Mouth ("o") between eyes */}
        <ellipse
          cx="111"
          cy="89"
          rx="8.5"
          ry="12.5"
          transform="rotate(-32 111 89)"
          fill="#FDE047"
          stroke="#17134A"
          strokeWidth="3.6"
        />
        <ellipse
          cx="111"
          cy="89"
          rx="2.6"
          ry="4.2"
          transform="rotate(-32 111 89)"
          fill="#17134A"
        />
      </g>
    </svg>
  );
};
