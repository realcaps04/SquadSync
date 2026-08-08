import React from 'react';
import { motion } from 'framer-motion';
import { Disc3 } from 'lucide-react';

const STATES = {
  ready:       { label: '◉  SPIN PLAYER',    bg: 'linear-gradient(135deg, #DC2626, #991B1B)', border: '#DC2626', shadow: '#DC2626', text: '#F1F1F3' },
  spinning:    { label: 'SPINNING...',        bg: 'linear-gradient(135deg, #0E1019, #0A0B12)', border: '#22D3EE', shadow: '#22D3EE', text: '#22D3EE' },
  calculating: { label: 'CALCULATING...',    bg: 'linear-gradient(135deg, #0E1019, #0A0B12)', border: '#F59E0B', shadow: '#F59E0B', text: '#F59E0B' },
  validating:  { label: 'VALIDATING...',     bg: 'linear-gradient(135deg, #0E1019, #0A0B12)', border: '#DC2626', shadow: '#DC2626', text: '#F87171' },
  complete:    { label: '✓  PLAYER SELECTED', bg: 'linear-gradient(135deg, #22C55E18, #22C55E08)', border: '#22C55E', shadow: '#22C55E', text: '#22C55E' },
};

export default function SpinButton({ spinState, onSpin, disabled }) {
  const s = STATES[spinState] || STATES.ready;
  const isActive = spinState === 'ready';

  return (
    <div className="flex flex-col items-center gap-2.5">
      <motion.button
        onClick={isActive && !disabled ? onSpin : undefined}
        disabled={!isActive || disabled}
        className="relative font-display font-black tracking-widest select-none"
        style={{
          background: s.bg,
          border: `1px solid ${s.border}`,
          color: s.text,
          padding: '16px 56px',
          fontSize: '0.82rem',
          letterSpacing: '0.22em',
          borderRadius: 3,
          cursor: isActive && !disabled ? 'pointer' : 'not-allowed',
          opacity: disabled ? 0.4 : 1,
          minWidth: 240,
          clipPath: 'polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%)',
        }}
        animate={isActive ? {
          boxShadow: [
            `0 0 10px ${s.shadow}33`,
            `0 0 24px ${s.shadow}66`,
            `0 0 10px ${s.shadow}33`,
          ],
        } : { boxShadow: `0 0 6px ${s.shadow}22` }}
        transition={isActive ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
        whileHover={isActive && !disabled ? { scale: 1.02 } : {}}
        whileTap={isActive && !disabled ? { scale: 0.97 } : {}}
      >
        {s.label}
      </motion.button>

      {/* Sub label */}
      <div className="flex items-center gap-2">
        {spinState !== 'ready' && spinState !== 'complete' && (
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
            <Disc3 size={11} style={{ color: s.border }} />
          </motion.div>
        )}
        <span className="label-tag" style={{ fontSize: '0.5rem', color: s.border, opacity: 0.6, letterSpacing: '0.14em' }}>
          {spinState === 'ready'       ? 'READY TO DRAFT'
          : spinState === 'spinning'   ? 'WHEEL IN MOTION'
          : spinState === 'calculating'? 'ENGINE PROCESSING'
          : spinState === 'validating' ? 'CHECKING RULES'
          : 'AWAITING CONFIRMATION'}
        </span>
      </div>
    </div>
  );
}
