import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { Zap } from 'lucide-react';

export default function TournamentStatus() {
  const { players, currentRound, selectionCount, availablePlayers, selectedPlayers, spinState } = useTournament();

  const systemLabel = spinState === 'spinning'    ? 'WHEEL SPINNING'
    : spinState === 'calculating' ? 'CALCULATING'
    : spinState === 'validating'  ? 'VALIDATING'
    : spinState === 'complete'    ? 'AWAITING CONFIRM'
    : 'SYSTEM READY';

  const systemColor = spinState === 'ready'    ? 'var(--text-dim)'
    : spinState === 'complete'  ? 'var(--warning)'
    : '#DC2626';

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        background: 'rgba(4,5,8,0.97)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid var(--border)',
        height: '34px',
      }}
    >
      {/* Top red line */}
      <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #DC262644 30%, #DC262644 70%, transparent)', position: 'absolute', top: 0, left: 0, right: 0 }} />

      <div className="flex items-center justify-between px-8 h-full">

        {/* Left */}
        <div className="flex items-center gap-2">
          <div className="status-dot online" />
          <span className="label-tag" style={{ fontSize: '0.54rem', color: 'var(--success)' }}>
            TOURNAMENT ONLINE
          </span>
        </div>

        {/* Center stats */}
        <div className="flex items-center gap-5">
          <BarStat label="PLAYERS"   value={0}                       color="var(--text-secondary)" />
          <Sep />
          <BarStat label="TEAMS"     value={players.length}          color="var(--text-secondary)" />
          <Sep />
          <BarStat label="CLANS"     value={new Set(players.map(p => p.clan)).size} color="var(--text-secondary)" />
          <Sep />
          <BarStat label="AVAILABLE" value={availablePlayers.length} color="var(--cyan)" />
          <Sep />
          <BarStat label="SELECTED"  value={selectedPlayers.length}  color="#DC2626" />
          <Sep />
          <BarStat label="ROUND"     value={String(currentRound).padStart(2, '0')} color="var(--warning)" />
          <Sep />
          <BarStat label="DRAFT #"   value={String(selectionCount).padStart(3,'0')} color="var(--cyan)" />
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          <Zap size={10} style={{ color: systemColor }} />
          <span className="label-tag" style={{ fontSize: '0.52rem', color: systemColor }}>
            {systemLabel}
          </span>
        </div>

      </div>
    </div>
  );
}

function BarStat({ label, value, color }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="font-display font-bold" style={{ fontSize: '0.62rem', color }}>{value}</span>
      <span className="label-tag" style={{ fontSize: '0.46rem', color: 'var(--text-dim)' }}>{label}</span>
    </div>
  );
}
function Sep() {
  return <div style={{ width: 1, height: 12, background: 'var(--border)' }} />;
}
