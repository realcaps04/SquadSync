import React from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, Layers, Trophy, Zap } from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import StatCard from '../components/StatCard';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

function getGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'GOOD MORNING' : h < 17 ? 'GOOD AFTERNOON' : 'GOOD EVENING';
}

export default function Dashboard() {
  const {
    players, selectedPlayers, availablePlayers,
    currentRound, selectionCount, tournament,
  } = useTournament();

  return (
    <motion.div className="min-h-screen px-8 py-8" variants={container} initial="hidden" animate="show">

      {/* ── Hero Header ──────────────────────────────────────────────────────── */}
      <motion.div variants={item} className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div style={{ width: 20, height: 1, background: '#DC2626' }} />
          <span className="section-label" style={{ fontSize: '0.55rem' }}>{getGreeting()}</span>
        </div>
        <h1 className="font-display font-black text-white mb-2"
          style={{ fontSize: '2rem', letterSpacing: '0.06em', lineHeight: 1.1 }}>
          SQUADSYNC{' '}
          <span style={{ color: '#DC2626', textShadow: '0 0 20px #DC262644' }}>TOURNAMENT</span>{' '}
          <span style={{ color: 'var(--text-secondary)' }}>CONTROL</span>
        </h1>
      </motion.div>

      {/* ── Tournament Banner ────────────────────────────────────────────────── */}
      <motion.div
        variants={item}
        className="relative overflow-hidden mb-6"
        style={{
          background: 'linear-gradient(135deg, #0E1019, #0A0B12)',
          border: '1px solid var(--border)',
          borderLeft: '3px solid #DC2626',
          borderRadius: 3,
          padding: '22px 28px',
        }}
      >
        {/* Watermark text */}
        <div
          className="font-display font-black absolute pointer-events-none select-none"
          style={{
            fontSize: '5rem', color: '#DC2626', opacity: 0.04,
            right: 20, top: '50%', transform: 'translateY(-50%)',
            letterSpacing: '0.04em',
          }}
        >
          NIGHTFALL
        </div>
        <div className="absolute top-0 left-0 w-32 h-32 pointer-events-none"
          style={{ background: 'radial-gradient(circle at 0 0, #DC262610, transparent)' }} />

        <div className="flex items-center justify-between relative">
          <div>
            <div className="section-label mb-1">ACTIVE TOURNAMENT</div>
            <div className="font-display font-black text-white" style={{ fontSize: '1.3rem', letterSpacing: '0.08em' }}>
              {tournament.name}
            </div>
            <div className="font-alt font-semibold mt-0.5" style={{ fontSize: '0.85rem', color: '#DC2626' }}>
              {tournament.subtitle} · {tournament.season}
            </div>
          </div>

          <div className="flex items-center gap-10">
            <TourStat label="CURRENT ROUND" value={`R0${currentRound}`}     color="#DC2626" />
            <TourStat label="MAX ROUNDS"    value={tournament.totalRounds}  color="var(--text-secondary)" />
            <TourStat label="PLAYERS LEFT"  value={availablePlayers.length} color="var(--cyan)" />
            <div className="flex items-center gap-2 px-4 py-2"
              style={{ background: '#22C55E0D', border: '1px solid #22C55E22', borderRadius: 3 }}>
              <div className="status-dot online" />
              <span className="label-tag" style={{ color: '#22C55E', fontSize: '0.58rem' }}>READY</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Stats Grid ───────────────────────────────────────────────────────── */}
      <motion.div variants={item} className="grid grid-cols-4 gap-3 mb-6">
        <StatCard label="TOTAL PLAYERS" value={players.length}         color="#DC2626"          icon={Users} />
        <StatCard label="TOTAL TEAMS"   value={tournament.totalTeams}  color="var(--secondary)" icon={Shield} />
        <StatCard label="TOTAL CLANS"   value={tournament.totalClans}  color="var(--cyan)"      icon={Layers} />
        <StatCard label="TOTAL ROUNDS"  value={tournament.totalRounds} color="var(--gold)"      icon={Trophy} />
      </motion.div>

      {/* ── Live Stats ───────────────────────────────────────────────────────── */}
      <motion.div variants={item}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 3 }}>

          {/* Header */}
          <div className="relative flex items-center gap-2 px-4 py-3 overflow-hidden"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            <div className="absolute top-0 left-0" style={{ width: 24, height: 2, background: '#DC2626' }} />
            <Zap size={12} style={{ color: '#DC2626' }} />
            <span className="label-tag" style={{ color: 'var(--text-secondary)', fontSize: '0.58rem' }}>
              LIVE STATISTICS
            </span>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-5 divide-x" style={{ borderColor: 'var(--border-subtle)' }}>
            {[
              { label: 'PLAYERS LEFT', value: availablePlayers.length,               color: 'var(--text-primary)' },
              { label: 'SELECTED',     value: selectedPlayers.length,                color: '#DC2626' },
              { label: 'CURRENT ROUND',value: `0${currentRound}`,                   color: 'var(--warning)' },
              { label: 'DRAFT #',      value: String(selectionCount).padStart(3,'0'), color: 'var(--cyan)' },
              { label: 'STATUS',       value: 'READY',                              color: 'var(--success)' },
            ].map((s, i) => (
              <div key={s.label} className="flex flex-col items-center justify-center py-6 px-4 gap-2"
                style={{ borderRight: i < 4 ? '1px solid var(--border-subtle)' : 'none' }}>
                <span className="font-display font-black" style={{ fontSize: '1.6rem', color: s.color, lineHeight: 1 }}>
                  {s.value}
                </span>
                <span className="label-tag" style={{ color: 'var(--text-dim)', fontSize: '0.5rem' }}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

    </motion.div>
  );
}

function TourStat({ label, value, color }) {
  return (
    <div className="text-center">
      <div className="font-display font-black" style={{ fontSize: '1.5rem', color, lineHeight: 1 }}>{value}</div>
      <div className="label-tag mt-1" style={{ color: 'var(--text-dim)', fontSize: '0.5rem' }}>{label}</div>
    </div>
  );
}
