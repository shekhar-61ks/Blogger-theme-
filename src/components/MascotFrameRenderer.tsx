import React from 'react';
import { MascotState } from '../utils/mascotFrameEngine';

interface MascotFrameRendererProps {
  photoUrl: string;
  customGifUrl?: string;
  state: MascotState;
  frameIndex: number; // 1..30
  sizePx?: number;
  className?: string;
  flipHorizontal?: boolean;
  tiltDeg?: number;
  showFrameHalo?: boolean;
}

export const MascotFrameRenderer: React.FC<MascotFrameRendererProps> = ({
  photoUrl,
  customGifUrl,
  state,
  frameIndex,
  sizePx = 110,
  className = '',
  flipHorizontal = false,
  tiltDeg = 0,
  showFrameHalo = false,
}) => {
  const effectiveSrc = customGifUrl && customGifUrl.trim() ? customGifUrl : photoUrl;
  const phase = ((frameIndex - 1) % 6) / 5;
  const waveA = Math.sin(phase * Math.PI * 2);
  const waveB = Math.cos(phase * Math.PI * 2);

  const isGenie = state === 'genie';
  const hasCrown =
    state === 'powerup' ||
    state === 'flight' ||
    state === 'genie' ||
    state === 'book' ||
    state === 'scissor' ||
    state === 'apk' ||
    state === 'store' ||
    state === 'video' ||
    state === 'passbook';

  const hasCape =
    state === 'powerup' ||
    state === 'flight' ||
    state === 'book' ||
    state === 'scissor' ||
    state === 'apk' ||
    state === 'store' ||
    state === 'video' ||
    state === 'passbook';

  const powerDropY =
    state === 'powerup' ? Math.max(0, 1 - ((frameIndex - 7) / 4)) * -22 : 0;
  const capeScaleY =
    state === 'powerup' ? Math.min(1, Math.max(0.2, (frameIndex - 6) / 5)) : 1;

  const flightAngle =
    state === 'flight' ? -14 + waveA * 3.5 : tiltDeg;

  // Keep core body & stance anchored (zero permanent whole-body vertical bouncing)
  const bobY = 0;

  const scissorAngle = 14 + Math.abs(waveA) * 24;
  const bookPageX = waveA * 11;
  const arcAngleDeg = Math.round(phase * 360);

  return (
    <div
      className={`relative select-none pointer-events-none inline-flex items-center justify-center ${className}`}
      style={{
        width: `${sizePx}px`,
        height: `${Math.round(sizePx * 1.15)}px`,
        transform: `translate3d(0, ${bobY}px, 0) rotate(${flightAngle.toFixed(1)}deg) ${
          flipHorizontal ? 'scaleX(-1)' : ''
        }`,
        willChange: 'transform',
      }}
    >
      {/* Hero Idle Energy Frame Halo with Subtle Texture/Light Arc Sweep */}
      {showFrameHalo && (
        <div
          className="absolute inset-[-10%] rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(251,191,36,0.12) 55%, transparent 74%)',
            border: '1.5px solid rgba(56,189,248,0.34)',
            boxShadow: '0 0 28px rgba(56,189,248,0.24), inset 0 0 18px rgba(255,255,255,0.28)',
          }}
        >
          <div
            className="absolute inset-0 rounded-full border-2 border-transparent"
            style={{
              borderTopColor: 'rgba(125, 211, 252, 0.72)',
              borderRightColor: 'rgba(253, 224, 71, 0.45)',
              transform: `rotate(${arcAngleDeg}deg)`,
            }}
          />
        </div>
      )}

      {/* Stardust Power Trail Behind Flying Character */}
      {state === 'flight' && (
        <svg
          viewBox="0 0 120 120"
          className="absolute -left-[34%] top-[18%] w-[65%] h-[65%] pointer-events-none overflow-visible"
        >
          <path
            d={`M18,74 Q${32 + waveA * 8},58 70,${48 + waveB * 4}`}
            fill="none"
            stroke="rgba(56,189,248,0.75)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="6 5"
          />
          <path
            d={`M8,88 Q${28 - waveB * 6},74 64,${64 + waveA * 4}`}
            fill="none"
            stroke="rgba(253,224,71,0.72)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx={16 + waveA * 4} cy={72} r="3" fill="#fde047" />
          <circle cx={34} cy={82 - waveB * 3} r="2.2" fill="#38bdf8" />
        </svg>
      )}

      {/* Flowing Crimson-Gold Superman Cape Behind Original Portrait */}
      {hasCape && (
        <svg
          viewBox="0 0 140 160"
          className="absolute left-1/2 top-[22%] -translate-x-1/2 w-[108%] h-[82%] z-[1] overflow-visible"
          style={{
            transform: `scaleY(${capeScaleY.toFixed(2)})`,
            transformOrigin: 'top center',
            filter: 'drop-shadow(0 8px 14px rgba(127, 29, 29, 0.38))',
          }}
        >
          <defs>
            <linearGradient id={`shCape-${frameIndex}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="55%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
          </defs>
          <path
            d={`M46,10 C22,42 ${10 + waveA * 11},98 ${18 + waveB * 12},142 Q70,${
              126 + waveA * 10
            } ${124 + waveB * 10},138 C132,96 ${118 - waveA * 8},44 94,10 Z`}
            fill={`url(#shCape-${frameIndex})`}
            stroke="#fbbf24"
            strokeWidth="2.6"
          />
          <path
            d={`M58,18 Q${52 + waveA * 9},80 ${48 + waveB * 8},128`}
            fill="none"
            stroke="rgba(253,224,71,0.52)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* Royal Golden Crown (Locked Right Above Original Hairline) */}
      {hasCrown && (
        <svg
          viewBox="0 0 80 46"
          className="absolute left-1/2 z-[6] -translate-x-1/2 overflow-visible"
          style={{
            top: isGenie ? '-5%' : '-3%',
            width: isGenie ? '44%' : '42%',
            transform: `translate3d(0, ${powerDropY.toFixed(1)}px, 0)`,
            filter: 'drop-shadow(0 3px 10px rgba(251, 191, 36, 0.78))',
          }}
        >
          <defs>
            <linearGradient id={`shCrown-${frameIndex}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <path
            d="M12,34 L8,14 L26,23 L40,6 L54,23 L72,14 L68,34 Z"
            fill={`url(#shCrown-${frameIndex})`}
            stroke="#78350f"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect
            x="11"
            y="33"
            width="58"
            height="7"
            rx="3.5"
            fill="#fbbf24"
            stroke="#78350f"
            strokeWidth="1.8"
          />
          <circle cx="40" cy="23" r="3.4" fill="#38bdf8" />
          <circle cx="24" cy="27" r="2.6" fill="#ef4444" />
          <circle cx="56" cy="27" r="2.6" fill="#10b981" />
        </svg>
      )}

      {/* EXACT ORIGINAL USER PROFILE PHOTO (100% Real Face, Glasses, Beard & 6-Arm Suit Preserved) */}
      <div
        className={`relative z-[4] w-full flex items-end justify-center ${
          isGenie ? 'h-[68%] overflow-hidden rounded-b-3xl -mt-3' : 'h-full'
        }`}
      >
        <img
          src={effectiveSrc}
          alt="Shekhar Kashyap"
          className={`w-full h-full object-contain ${
            isGenie ? 'object-top scale-[1.18]' : 'object-bottom'
          }`}
          style={{
            filter:
              state === 'powerup' || state === 'flight'
                ? 'drop-shadow(0 8px 18px rgba(56, 189, 248, 0.35)) drop-shadow(0 4px 12px rgba(251, 191, 36, 0.25))'
                : 'drop-shadow(0 10px 18px rgba(14, 116, 144, 0.26))',
          }}
        />
      </div>

      {/* State 4 Prop: Mini Baby-Genie Smoke Puff + Tiny Golden Lamp + Dangling Legs */}
      {isGenie && (
        <svg
          viewBox="0 0 120 70"
          className="absolute -bottom-[14%] left-1/2 -translate-x-1/2 w-[108%] h-[48%] z-[7] overflow-visible"
        >
          {/* Turquoise-Gold POOF Cloud */}
          <circle cx="30" cy="26" r={13 + waveA * 2} fill="rgba(56,189,248,0.52)" />
          <circle cx="90" cy="26" r={13 - waveA * 2} fill="rgba(45,212,191,0.5)" />
          <ellipse cx="60" cy="28" rx="34" ry="15" fill="rgba(186,230,253,0.78)" />
          {/* Dangling Tiny Suit Legs & Gold Shoes */}
          <g transform={`translate(46, 20) rotate(${(waveA * 14).toFixed(1)})`}>
            <rect x="-5" y="0" width="10" height="22" rx="4.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.3" />
            <ellipse cx="1" cy="24" rx="7" ry="4.5" fill="#f59e0b" />
          </g>
          <g transform={`translate(74, 20) rotate(${(-waveA * 14).toFixed(1)})`}>
            <rect x="-5" y="0" width="10" height="22" rx="4.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.3" />
            <ellipse cx="-1" cy="24" rx="7" ry="4.5" fill="#f59e0b" />
          </g>
          {/* Tiny Shimmering Golden Lamp */}
          <g transform="translate(88, 6)">
            <ellipse cx="10" cy="12" rx="10" ry="5" fill="#fbbf24" stroke="#92400e" strokeWidth="1.3" />
            <path d="M18,10 Q25,4 22,2" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
            <circle cx="24" cy="1" r="2.2" fill="#67e8f9" />
          </g>
        </svg>
      )}

      {/* State 5 Prop: Sarkari Job Open Glowing Book + Frame-by-Frame Page Turn */}
      {state === 'book' && (
        <svg
          viewBox="0 0 120 70"
          className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[92%] h-[42%] z-[8] overflow-visible"
          style={{ filter: 'drop-shadow(0 6px 12px rgba(14,165,233,0.4))' }}
        >
          <rect
            x="16"
            y="14"
            width="88"
            height="46"
            rx="6"
            fill="#0284c7"
            stroke="#fbbf24"
            strokeWidth="2.5"
          />
          <path d="M21,18 Q40,12 59,20 L59,54 Q40,48 21,54 Z" fill="#ffffff" />
          <path d="M61,20 Q80,12 99,18 L99,54 Q80,48 61,54 Z" fill="#f0f9ff" />
          {/* Animated flipping center page */}
          <path
            d={`M60,20 Q${60 + bookPageX * 1.4},4 ${60 + bookPageX * 2.2},20 L${
              60 + bookPageX * 2.2
            },52 Q${60 + bookPageX},44 60,54 Z`}
            fill="#e0f2fe"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <line x1="27" y1="28" x2="52" y2="28" stroke="#94a3b8" strokeWidth="2" />
          <line x1="27" y1="36" x2="48" y2="36" stroke="#94a3b8" strokeWidth="2" />
          <line x1="68" y1="28" x2="92" y2="28" stroke="#94a3b8" strokeWidth="2" />
          <line x1="68" y1="36" x2="88" y2="36" stroke="#94a3b8" strokeWidth="2" />
          <circle cx={60 + bookPageX * 1.5} cy={6} r="3" fill="#fde047" />
        </svg>
      )}

      {/* State 6 Prop: e-Card / Photo Crop CR80 ID Card + Animated Scissors */}
      {state === 'scissor' && (
        <svg
          viewBox="0 0 130 74"
          className="absolute bottom-[2%] left-1/2 -translate-x-1/2 w-[96%] h-[44%] z-[8] overflow-visible"
          style={{ filter: 'drop-shadow(0 6px 12px rgba(14,165,233,0.36))' }}
        >
          {/* Dashed crop frame */}
          <rect
            x="10"
            y="12"
            width="66"
            height="46"
            rx="6"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          {/* CR80 Card Mockup */}
          <rect
            x="14"
            y="16"
            width="58"
            height="38"
            rx="5"
            fill="#ffffff"
            stroke="#0ea5e9"
            strokeWidth="2"
          />
          <rect x="18" y="20" width="50" height="7" rx="2" fill="#38bdf8" />
          <rect x="18" y="31" width="15" height="17" rx="2" fill="#bae6fd" />
          <rect x="37" y="32" width="27" height="4" rx="1.5" fill="#94a3b8" />
          <rect x="37" y="40" width="20" height="4" rx="1.5" fill="#cbd5e1" />
          {/* Animated Scissors */}
          <g transform="translate(86, 36) rotate(-20)">
            <g transform={`rotate(${(-scissorAngle).toFixed(1)})`}>
              <path d="M0,0 L-26,-5 L-31,0 L0,3 Z" fill="#e2e8f0" stroke="#334155" strokeWidth="1.4" />
              <circle cx="11" cy="-6" r="6" fill="none" stroke="#0ea5e9" strokeWidth="3" />
            </g>
            <g transform={`rotate(${scissorAngle.toFixed(1)})`}>
              <path d="M0,0 L-26,5 L-31,0 L0,-3 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="1.4" />
              <circle cx="11" cy="7" r="6" fill="none" stroke="#0ea5e9" strokeWidth="3" />
            </g>
            <circle cx="0" cy="0" r="2.6" fill="#fbbf24" />
            <circle cx="-29" cy={waveA * 4} r="2.8" fill="#fde047" />
          </g>
        </svg>
      )}

      {/* Remaining Category Card Signature Micro-Reactions */}
      {state === 'apk' && (
        <svg viewBox="0 0 90 60" className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[74%] h-[38%] z-[8]">
          <rect x="28" y="6" width="34" height="48" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
          <rect x="32" y="12" width="26" height="32" rx="3" fill="#0284c7" />
          <path d="M39,28 L44,33 L53,22" fill="none" stroke="#10b981" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      )}
      {state === 'store' && (
        <svg viewBox="0 0 90 60" className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[74%] h-[38%] z-[8]">
          <path d="M33,20 C33,10 57,10 57,20" fill="none" stroke="#fbbf24" strokeWidth="3" />
          <rect x="24" y="20" width="42" height="34" rx="5" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2" />
          <circle cx="68" cy={14 + waveA * 3} r="4" fill="#fde047" />
        </svg>
      )}
      {state === 'video' && (
        <svg viewBox="0 0 90 60" className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[76%] h-[38%] z-[8]">
          <rect x="20" y="22" width="50" height="32" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <g transform={`translate(20, 22) rotate(${(-14 + waveA * 10).toFixed(1)})`}>
            <rect x="0" y="-10" width="50" height="10" rx="2" fill="#f59e0b" />
          </g>
          <polygon points="40,32 54,39 40,46" fill="#ffffff" />
        </svg>
      )}
      {state === 'passbook' && (
        <svg viewBox="0 0 90 60" className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[76%] h-[38%] z-[8]">
          <rect x="20" y="24" width="50" height="28" rx="4" fill="#ffffff" stroke="#10b981" strokeWidth="2.2" />
          <circle cx="52" cy="38" r="7" fill="none" stroke="#0ea5e9" strokeWidth="2" />
          <g transform={`translate(45, ${6 + waveA * 5})`}>
            <rect x="-10" y="8" width="20" height="7" rx="2" fill="#b45309" />
            <rect x="-4" y="0" width="8" height="10" rx="3" fill="#f59e0b" />
          </g>
        </svg>
      )}
    </div>
  );
};
