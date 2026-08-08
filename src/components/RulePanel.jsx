import React from 'react';
import { motion } from 'framer-motion';
import { useTournament } from '../context/TournamentContext';

const RULES = [
  { key: 'teamProtection',   label: 'AVOID SAME TEAM',   desc: 'Prevent consecutive picks from the same team' },
  { key: 'clanProtection',   label: 'AVOID SAME CLAN',   desc: 'Prevent repeated clan picks when possible' },
  { key: 'playerProtection', label: 'EXCLUDE SELECTED',  desc: 'Remove already selected teams from the pool' },
  { key: 'teamBalancing',    label: 'TEAM BALANCING',    desc: 'Maintain fair team distribution across rounds' },
  { key: 'manualExclusions', label: 'MANUAL EXCLUSIONS', desc: 'Respect manually excluded teams' },
  { key: 'autoRespin',       label: 'AUTO RE-SPIN',      desc: 'Automatically retry invalid selections' },
];

export default function RulePanel() {
  const { rules, toggleRule } = useTournament();

  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 3, width: 218 }}>
      <div
        className="relative px-4 py-3 overflow-hidden"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <div className="absolute top-0 left-0" style={{ width: 30, height: 2, background: '#DC2626' }} />
        <div className="font-display font-bold text-white tracking-widest" style={{ fontSize: '0.62rem' }}>
          SELECTION RULES
        </div>
        <div className="label-tag mt-0.5" style={{ color: 'var(--text-dim)', fontSize: '0.48rem' }}>
          ENGINE CONFIGURATION
        </div>
      </div>

      {RULES.map((rule, idx) => (
        <RuleRow
          key={rule.key}
          rule={rule}
          enabled={rules[rule.key]}
          onToggle={() => toggleRule(rule.key)}
          isLast={idx === RULES.length - 1}
        />
      ))}
    </div>
  );
}

function RuleRow({ rule, enabled, onToggle, isLast }) {
  return (
    <div
      className="px-4 py-3"
      style={{
        borderBottom: isLast ? 'none' : '1px solid var(--border-subtle)',
        transition: 'background 0.15s',
      }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(220,38,38,0.03)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div
            className="font-display font-semibold mb-1"
            style={{
              fontSize: '0.58rem', letterSpacing: '0.1em',
              color: enabled ? 'var(--text-primary)' : 'var(--text-dim)',
            }}
          >
            {rule.label}
          </div>
          <div style={{ fontSize: '0.66rem', color: 'var(--text-dim)', lineHeight: 1.4 }}>
            {rule.desc}
          </div>
        </div>

        <div
          onClick={onToggle}
          className={`toggle-track ${enabled ? 'on' : 'off'}`}
          role="switch" aria-checked={enabled}
          style={{ cursor: 'pointer', flexShrink: 0, marginTop: 2 }}
        >
          <motion.div
            className="toggle-thumb"
            animate={{ left: enabled ? 21 : 3 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        </div>
      </div>
    </div>
  );
}
