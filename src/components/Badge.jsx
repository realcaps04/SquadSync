import React from 'react';

// Clan colors — still colorful for wheel differentiation, but red is dominant
const CLAN_COLORS = {
  Nova:    '#DC2626',  // Red (primary clan)
  Eclipse: '#2563EB',  // Blue
  Phantom: '#22D3EE',  // Cyan
  Titan:   '#F59E0B',  // Amber
  Void:    '#8B5CF6',  // Purple
  Specter: '#22C55E',  // Green
  Apex:    '#EC4899',  // Pink
  Nexus:   '#F97316',  // Orange
  Storm:   '#06B6D4',  // Sky
  Blaze:   '#EF4444',  // Light red
  Cipher:  '#A855F7',  // Violet
  Zenith:  '#14B8A6',  // Teal
};

const RANK_STYLES = {
  Pro:     { bg: '#DC262618', border: '#DC262655', text: '#F87171',  label: 'PRO' },
  Elite:   { bg: '#22D3EE18', border: '#22D3EE55', text: '#67E8F9',  label: 'ELITE' },
  Veteran: { bg: '#F59E0B18', border: '#F59E0B55', text: '#FCD34D',  label: 'VET' },
  Rising:  { bg: '#22C55E18', border: '#22C55E55', text: '#86EFAC',  label: 'RISING' },
};

const STATUS_STYLES = {
  Available: { bg: '#22C55E0D', border: '#22C55E33', text: '#22C55E', dot: '#22C55E' },
  Selected:  { bg: '#DC26260D', border: '#DC262633', text: '#F87171', dot: '#DC2626' },
  Excluded:  { bg: '#8B5CF60D', border: '#8B5CF633', text: '#A78BFA', dot: '#8B5CF6' },
};

export default function Badge({ type, value, className = '' }) {
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    fontFamily: "'Orbitron', monospace",
    fontWeight: 600,
    fontSize: '0.56rem',
    letterSpacing: '0.1em',
    padding: '2px 7px',
    borderRadius: 2,
    whiteSpace: 'nowrap',
  };

  if (type === 'rank') {
    const s = RANK_STYLES[value] || RANK_STYLES.Rising;
    return (
      <span className={className} style={{ ...base, background: s.bg, border: `1px solid ${s.border}`, color: s.text }}>
        {s.label}
      </span>
    );
  }

  if (type === 'status') {
    const key = value === 'Available' ? 'Available' : value === 'Selected' ? 'Selected' : 'Excluded';
    const s = STATUS_STYLES[key];
    return (
      <span className={className} style={{ ...base, background: s.bg, border: `1px solid ${s.border}`, color: s.text, gap: 5 }}>
        <span style={{ width: 4, height: 4, borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
        {value.toUpperCase()}
      </span>
    );
  }

  if (type === 'clan') {
    const color = CLAN_COLORS[value] || '#DC2626';
    return (
      <span className={className} style={{ ...base, background: color + '15', border: `1px solid ${color}44`, color }}>
        {value.toUpperCase()}
      </span>
    );
  }

  if (type === 'round') {
    return (
      <span className={className} style={{ ...base, background: '#F59E0B12', border: '1px solid #F59E0B44', color: '#FCD34D' }}>
        R{String(value).padStart(2, '0')}
      </span>
    );
  }

  return null;
}

export { CLAN_COLORS };
