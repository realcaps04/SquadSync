import React, { useEffect, useRef, useCallback } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { CLAN_COLORS } from './Badge';

const SIZE = 620;
const CX = SIZE / 2;
const CY = SIZE / 2;
const OUTER_R = SIZE / 2 - 12;
const INNER_R = OUTER_R - 58;
const CENTER_R = 88;

function describeArc(cx, cy, r, startAngle, endAngle) {
  const toRad = (deg) => (deg - 90) * (Math.PI / 180);
  const x1 = cx + r * Math.cos(toRad(startAngle));
  const y1 = cy + r * Math.sin(toRad(startAngle));
  const x2 = cx + r * Math.cos(toRad(endAngle));
  const y2 = cy + r * Math.sin(toRad(endAngle));
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

function midAngle(startAngle, endAngle) {
  return startAngle + (endAngle - startAngle) / 2;
}

export default function SpinWheel({ players, isSpinning, spinState, targetPlayerIndex, onSpinComplete, onSpin, isShuffling }) {
  const controls = useAnimation();
  const currentRotation = useRef(0);

  const segmentCount = Math.max(players.length, 1);
  const segmentAngle = 360 / segmentCount;

  const getTargetAngle = useCallback((index) => {
    const segMid = index * segmentAngle + segmentAngle / 2;
    const spins = 8;
    return currentRotation.current + spins * 360 + (270 - segMid + 360) % 360;
  }, [segmentAngle]);

  useEffect(() => {
    if (isSpinning && spinState === 'spinning' && targetPlayerIndex !== null && targetPlayerIndex >= 0) {
      const target = getTargetAngle(targetPlayerIndex);
      controls.start({
        rotate: target,
        transition: { duration: 4.2, ease: [0.12, 0.04, 0.01, 1.0] },
      }).then(() => {
        currentRotation.current = target % 360;
        if (onSpinComplete) onSpinComplete();
      });
    }
  }, [isSpinning, spinState, targetPlayerIndex]);

  useEffect(() => {
    if (isShuffling) {
      const target = currentRotation.current + 1080;
      controls.start({
        rotate: target,
        transition: { duration: 1.0, ease: 'easeInOut' }
      }).then(() => {
        currentRotation.current = target % 360;
      });
    }
  }, [isShuffling]);

  const stateLabel = isShuffling                 ? 'SHUFFLING...'
    : spinState === 'spinning'    ? 'CALCULATING...'
    : spinState === 'calculating' ? 'PROCESSING...'
    : spinState === 'validating'  ? 'VALIDATING...'
    : spinState === 'complete'    ? 'LOCKED'
    : 'READY';

  const stateColor = isShuffling                 ? '#F59E0B'
    : spinState === 'spinning'    ? '#22D3EE'
    : spinState === 'calculating' ? '#F59E0B'
    : spinState === 'validating'  ? '#DC2626'
    : spinState === 'complete'    ? '#22C55E'
    : '#3D3F50';

  const subLabel = isShuffling                  ? 'SHUFFLING SEED'
    : spinState === 'complete' ? 'TEAM SELECTED'
    : spinState !== 'ready'       ? 'SELECTING TEAM'
    : 'SQUADSYNC';

  return (
    <div className="relative flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>

      {/* Outer ring glow when active */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          border: '1px solid #1C1E2C',
          transition: 'box-shadow 0.5s ease',
          boxShadow: spinState !== 'ready'
            ? `0 0 50px #DC262622, inset 0 0 40px #DC262208`
            : 'none',
        }}
      />

      {/* Static tick marks */}
      <svg className="absolute inset-0 pointer-events-none" width={SIZE} height={SIZE}>
        {Array.from({ length: 72 }).map((_, i) => {
          const angle = (i * 5 - 90) * (Math.PI / 180);
          const isMajor = i % 6 === 0;
          const r1 = OUTER_R + 4;
          const r2 = isMajor ? r1 + 9 : r1 + 4;
          return (
            <line key={i}
              x1={CX + r1 * Math.cos(angle)} y1={CY + r1 * Math.sin(angle)}
              x2={CX + r2 * Math.cos(angle)} y2={CY + r2 * Math.sin(angle)}
              stroke={isMajor ? '#DC262666' : '#1C1E2C'}
              strokeWidth={isMajor ? 1.5 : 0.8}
            />
          );
        })}
        <circle cx={CX} cy={CY} r={OUTER_R + 15} fill="none" stroke="#1C1E2C" strokeWidth="1" />
        <circle cx={CX} cy={CY} r={OUTER_R + 5}  fill="none" stroke="#DC262633" strokeWidth="0.8" />
      </svg>

      {/* Spinning wheel */}
      <motion.div
        animate={controls}
        style={{ width: SIZE, height: SIZE, position: 'absolute', top: 0, left: 0, originX: '50%', originY: '50%' }}
      >
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <defs>
            {players.map((p, i) => {
              const color = CLAN_COLORS[p.clan] || '#DC2626';
              return (
                <radialGradient key={i} id={`seg-${i}`} cx="50%" cy="50%" r="50%">
                  <stop offset="35%" stopColor={color} stopOpacity="0.14" />
                  <stop offset="100%" stopColor={color} stopOpacity="0.03" />
                </radialGradient>
              );
            })}
          </defs>

          {/* Segments */}
          {players.map((p, i) => {
            const startAngle = i * segmentAngle;
            const endAngle   = startAngle + segmentAngle;
            const color      = CLAN_COLORS[p.clan] || '#DC2626';
            const mid        = midAngle(startAngle, endAngle);
            const midRad     = (mid - 90) * (Math.PI / 180);
            const textR      = INNER_R - 28;
            const tx         = CX + textR * Math.cos(midRad);
            const ty         = CY + textR * Math.sin(midRad);
            const showLabel  = segmentCount <= 32 || i % 2 === 0;

            return (
              <g key={p.id}>
                <path
                  d={describeArc(CX, CY, INNER_R, startAngle, endAngle)}
                  fill={`url(#seg-${i})`}
                  stroke={color}
                  strokeWidth="0.4"
                  strokeOpacity="0.25"
                />
                {showLabel && segmentAngle > 4 && (
                  <text
                    x={tx} y={ty}
                    textAnchor="middle" dominantBaseline="middle"
                    transform={`rotate(${mid}, ${tx}, ${ty})`}
                    fill={color}
                    fontSize={segmentCount <= 16 ? 9 : segmentCount <= 32 ? 7.5 : 5.5}
                    fontFamily="'Orbitron', monospace"
                    fontWeight="700"
                    opacity="0.85"
                    style={{ letterSpacing: '0.04em' }}
                  >
                    {p.team.length > 8 ? p.team.slice(0, 8) : p.team}
                  </text>
                )}
              </g>
            );
          })}

          {/* Dividers */}
          {players.map((_, i) => {
            const angle = (i * segmentAngle - 90) * (Math.PI / 180);
            return (
              <line key={`d-${i}`}
                x1={CX + CENTER_R * Math.cos(angle)} y1={CY + CENTER_R * Math.sin(angle)}
                x2={CX + INNER_R  * Math.cos(angle)} y2={CY + INNER_R  * Math.sin(angle)}
                stroke="#1C1E2C" strokeWidth="0.6"
              />
            );
          })}

          {/* Inner rings */}
          <circle cx={CX} cy={CY} r={CENTER_R + 2}  fill="none" stroke="#DC262644" strokeWidth="1" />
          <circle cx={CX} cy={CY} r={CENTER_R}       fill="#040508" stroke="#1C1E2C" strokeWidth="0.8" />
          <circle cx={CX} cy={CY} r={CENTER_R - 12}  fill="none" stroke="#1C1E2C" strokeWidth="0.8" />
          <circle cx={CX} cy={CY} r={CENTER_R - 26}  fill="none" stroke="#DC262622" strokeWidth="0.6" strokeDasharray="3 5" />
        </svg>
      </motion.div>

      {/* Center (non-rotating clickable button) */}
      <button
        type="button"
        onClick={() => { if (spinState === 'ready' && onSpin) onSpin(); }}
        disabled={spinState !== 'ready'}
        className="absolute flex flex-col items-center justify-center text-center select-none"
        style={{
          width: (CENTER_R - 8) * 2,
          height: (CENTER_R - 8) * 2,
          borderRadius: '50%',
          cursor: spinState === 'ready' ? 'pointer' : 'default',
          background: 'rgba(4,5,8,0.96)',
          border: `1px solid ${stateColor}66`,
          boxShadow: spinState === 'ready' ? '0 0 20px rgba(220,38,38,0.15), inset 0 0 12px rgba(220,38,38,0.08)' : 'none',
          transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          outline: 'none',
          zIndex: 5,
        }}
        onMouseEnter={e => {
          if (spinState === 'ready') {
            e.currentTarget.style.borderColor = '#DC2626';
            e.currentTarget.style.boxShadow = '0 0 30px rgba(220,38,38,0.45), inset 0 0 20px rgba(220,38,38,0.25)';
            e.currentTarget.style.transform = 'scale(1.04)';
          }
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'scale(1)';
          if (spinState === 'ready') {
            e.currentTarget.style.borderColor = `${stateColor}66`;
            e.currentTarget.style.boxShadow = '0 0 20px rgba(220,38,38,0.15), inset 0 0 12px rgba(220,38,38,0.08)';
          } else {
            e.currentTarget.style.borderColor = `${stateColor}66`;
            e.currentTarget.style.boxShadow = 'none';
          }
        }}
      >
        <div className="font-display font-bold" style={{ fontSize: '0.46rem', color: stateColor, letterSpacing: '0.18em', marginBottom: 5 }}>
          {subLabel}
        </div>
        <div
          className="font-display font-black"
          style={{
            fontSize: spinState === 'ready' ? '1rem' : '0.78rem',
            color: stateColor,
            textShadow: `0 0 14px ${stateColor}88`,
            letterSpacing: '0.06em',
            transition: 'all 0.3s ease',
          }}
        >
          {stateLabel}
        </div>
        {spinState === 'ready' && (
          <div style={{ marginTop: 5, width: 22, height: 1, background: 'linear-gradient(90deg, transparent, #DC2626, transparent)' }} />
        )}
      </button>

      {/* Pointer */}
      <WheelPointer isActive={spinState === 'complete'} />
    </div>
  );
}

function WheelPointer({ isActive }) {
  return (
    <motion.div
      className="absolute"
      style={{ top: -6, left: '50%', transform: 'translateX(-50%)', zIndex: 10 }}
      animate={isActive ? { y: [0, -4, 0] } : { y: 0 }}
      transition={{ duration: 0.5, repeat: isActive ? Infinity : 0, ease: 'easeInOut' }}
    >
      <svg width="22" height="34" viewBox="0 0 22 34">
        <defs>
          <linearGradient id="ptr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isActive ? '#22C55E' : '#DC2626'} />
            <stop offset="100%" stopColor={isActive ? '#22C55E00' : '#DC262600'} />
          </linearGradient>
        </defs>
        <polygon
          points="11,30 2,5 20,5"
          fill="url(#ptr)"
          stroke={isActive ? '#22C55E' : '#DC2626'}
          strokeWidth="1"
          style={{ filter: `drop-shadow(0 0 4px ${isActive ? '#22C55E' : '#DC2626'})` }}
        />
        <circle cx="11" cy="32" r="2" fill={isActive ? '#22C55E' : '#DC2626'} />
      </svg>
    </motion.div>
  );
}
