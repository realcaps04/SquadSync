import React from 'react';
import { CLAN_COLORS } from './Badge';

export default function LiveStats({
  totalPlayers, availableCount, selectedCount, excludedCount,
  currentRound, selectionCount,
  lastSelectedPlayer, lastSelectedTeam, lastSelectedClan,
}) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 3, width: 198 }}>

      {/* Header */}
      <div
        className="relative px-4 py-3 overflow-hidden"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <div className="absolute top-0 left-0" style={{ width: 30, height: 2, background: '#DC2626' }} />
        <div className="font-display font-bold text-white tracking-widest" style={{ fontSize: '0.62rem' }}>
          SELECTION STATUS
        </div>
      </div>

      {/* Stats */}
      <div>
        <Row label="TEAMS LEFT"    value={availableCount}                          color="var(--text-primary)" />
        <Row label="AVAILABLE"     value={availableCount}                          color="var(--cyan)" />
        <Row label="SELECTED"      value={selectedCount}                           color="#DC2626" />
        <Row label="EXCLUDED"      value={excludedCount}                           color="#8B5CF6" />
        <div style={{ height: 1, background: 'linear-gradient(90deg, #DC262622, transparent)' }} />
        <Row label="CURRENT ROUND" value={`0${currentRound}`}                     color="var(--warning)" />
        <Row label="SELECTION #"   value={String(selectionCount).padStart(3,'0')} color="var(--cyan)" />
      </div>

      {/* Last selection */}
      <div className="px-4 py-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <div className="label-tag mb-2" style={{ color: 'var(--text-dim)', fontSize: '0.5rem' }}>
          LAST SELECTION
        </div>
        {lastSelectedTeam ? (
          <div>
            <div className="font-display font-black text-white" style={{ fontSize: '0.85rem', letterSpacing: '0.04em' }}>
              {lastSelectedTeam}
            </div>
            <div className="font-display font-semibold mt-1" style={{
              fontSize: '0.56rem',
              color: CLAN_COLORS[lastSelectedClan] || '#DC2626',
              letterSpacing: '0.1em',
            }}>
              {lastSelectedClan?.toUpperCase()}
            </div>
          </div>
        ) : (
          <div className="font-display" style={{ fontSize: '0.62rem', color: 'var(--text-dim)' }}>
            NONE
          </div>
        )}
      </div>

      {/* Team protection */}
      {lastSelectedTeam && (
        <div className="px-4 py-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div className="label-tag mb-1.5" style={{ color: 'var(--text-dim)', fontSize: '0.5rem' }}>
            PROTECTED TEAM
          </div>
          <div
            className="flex items-center justify-between px-2.5 py-1.5"
            style={{ background: '#DC262608', border: '1px solid #DC262622', borderRadius: 2 }}
          >
            <div className="font-display font-semibold" style={{ fontSize: '0.56rem', color: '#F87171' }}>
              {lastSelectedTeam.length > 13 ? lastSelectedTeam.slice(0, 13) + '…' : lastSelectedTeam}
            </div>
            <div className="label-tag" style={{ fontSize: '0.46rem', color: '#DC2626' }}>
              LOCKED
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, color }) {
  return (
    <div
      className="flex items-center justify-between px-4 py-2"
      style={{ borderBottom: '1px solid var(--border-subtle)' }}
    >
      <span className="label-tag" style={{ color: 'var(--text-dim)', fontSize: '0.5rem' }}>{label}</span>
      <span className="font-display font-bold" style={{ color, fontSize: '0.72rem' }}>{value}</span>
    </div>
  );
}
