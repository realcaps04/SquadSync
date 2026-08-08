import React from 'react';
import { motion } from 'framer-motion';

const STEPS = ['READY', 'SPINNING', 'CALCULATING', 'VALIDATING', 'SELECTED'];
const STEP_MAP = {
  ready:       0,
  spinning:    1,
  calculating: 2,
  validating:  3,
  complete:    4,
};
const STEP_COLORS = ['#94A3B8', '#22D3EE', '#F59E0B', '#7C3AED', '#22C55E'];

export default function SelectionStatus({ spinState }) {
  const activeStep = STEP_MAP[spinState] ?? 0;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="label-tag" style={{ color: 'var(--text-dim)', fontSize: '0.55rem' }}>
        SELECTION PROCESS
      </div>
      <div className="flex items-center gap-1">
        {STEPS.map((step, i) => {
          const isActive  = i === activeStep;
          const isDone    = i < activeStep;
          const color     = STEP_COLORS[i];

          return (
            <React.Fragment key={step}>
              {/* Step */}
              <div className="flex flex-col items-center gap-1">
                <motion.div
                  className="flex items-center justify-center"
                  animate={isActive ? { opacity: [1, 0.4, 1] } : {}}
                  transition={isActive ? { duration: 0.8, repeat: Infinity } : {}}
                  style={{
                    width: 28, height: 28,
                    borderRadius: 3,
                    background: isDone ? color + '22'
                      : isActive ? color + '22'
                      : 'var(--surface)',
                    border: `1px solid ${isDone || isActive ? color + '66' : 'var(--border-subtle)'}`,
                    color: isDone || isActive ? color : 'var(--text-dim)',
                  }}
                >
                  {isDone ? (
                    <svg width="10" height="10" viewBox="0 0 10 10">
                      <polyline points="2,5 4.5,7.5 8,3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
                    </svg>
                  ) : (
                    <span className="font-display font-bold" style={{ fontSize: '0.5rem' }}>
                      {i + 1}
                    </span>
                  )}
                </motion.div>
                <span
                  className="font-display"
                  style={{
                    fontSize: '0.45rem',
                    letterSpacing: '0.08em',
                    color: isDone || isActive ? color : 'var(--text-dim)',
                  }}
                >
                  {step}
                </span>
              </div>

              {/* Connector */}
              {i < STEPS.length - 1 && (
                <div style={{ width: 20, height: 1, background: i < activeStep ? STEP_COLORS[i] + '66' : 'var(--border-subtle)', marginBottom: 16 }} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
