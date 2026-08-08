import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

function useAnimatedCounter(target, duration = 700) {
  const [current, setCurrent] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const start = prev.current;
    const diff = target - start;
    const startTime = performance.now();
    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(start + diff * ease));
      if (progress < 1) requestAnimationFrame(tick);
      else prev.current = target;
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return current;
}

export default function StatCard({ label, value, icon: Icon, color = '#DC2626', subtitle, animate = true, large = false }) {
  const numericValue = typeof value === 'number' ? value : 0;
  const animatedValue = useAnimatedCounter(numericValue);
  const displayValue = animate && typeof value === 'number' ? animatedValue : value;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="relative overflow-hidden"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 3,
        padding: large ? '20px 24px' : '15px 20px',
      }}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-0"
        style={{ width: '40%', height: 2, background: color, opacity: 0.7 }}
      />

      <div className="flex items-start justify-between">
        <div>
          <div className="label-tag mb-2" style={{ color: 'var(--text-dim)', fontSize: '0.54rem' }}>
            {label}
          </div>
          <div
            className="font-display font-black"
            style={{
              color,
              fontSize: large ? '2.4rem' : '1.8rem',
              lineHeight: 1,
              textShadow: `0 0 20px ${color}33`,
            }}
          >
            {displayValue}
          </div>
          {subtitle && (
            <div className="mt-1" style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{subtitle}</div>
          )}
        </div>
        {Icon && (
          <div
            style={{
              width: 34, height: 34,
              background: color + '15',
              border: `1px solid ${color}33`,
              borderRadius: 3,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Icon size={15} style={{ color }} strokeWidth={1.5} />
          </div>
        )}
      </div>

      {/* Bottom-right corner */}
      <div className="absolute bottom-0 right-0" style={{ width: 18, height: 18, borderTop: `1px solid ${color}22`, borderLeft: `1px solid ${color}22` }} />
    </motion.div>
  );
}
