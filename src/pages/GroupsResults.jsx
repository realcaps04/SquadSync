import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Shield, Users } from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import { CLAN_COLORS } from '../components/Badge';

export default function GroupsResults() {
  const { players, selectionHistory, numGroups, teamsPerGroup } = useTournament();

  const groups = useMemo(() => {
    const arr = Array.from({ length: numGroups }, (_, i) => ({
      name: `Group ${String.fromCharCode(65 + i)}`,
      teams: []
    }));

    // Sort selection history chronologically for group assignment (since selectionHistory is newest-first in context!)
    const chronologicalHistory = [...selectionHistory].reverse();

    chronologicalHistory.forEach((item, index) => {
      const groupIdx = Math.floor(index / teamsPerGroup);
      if (groupIdx >= 0 && groupIdx < numGroups) {
        arr[groupIdx].teams.push(item);
      }
    });

    return arr;
  }, [numGroups, teamsPerGroup, selectionHistory]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 180, damping: 20 } }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-[1400px] mx-auto px-8 py-8"
    >
      {/* ── Page Header ── */}
      <div className="flex items-center justify-between mb-8 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div>
          <h1 className="font-display font-black text-2xl text-white tracking-wider flex items-center gap-3">
            <Trophy className="text-red-500" size={24} />
            GROUPS DASHBOARD
          </h1>
          <p className="font-display text-slate-500 mt-1" style={{ fontSize: '0.68rem', letterSpacing: '0.14em' }}>
            SEQUENTIAL DRAFT STAGE RESULTS
          </p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <span className="font-display font-bold text-red-500" style={{ fontSize: '1.2rem', letterSpacing: '0.04em' }}>
              {numGroups}
            </span>
            <span className="font-display text-slate-500 block" style={{ fontSize: '0.52rem', letterSpacing: '0.08em' }}>
              TOTAL GROUPS
            </span>
          </div>
          <div style={{ width: 1, height: 32, background: 'var(--border-subtle)' }} />
          <div className="text-right">
            <span className="font-display font-bold text-white" style={{ fontSize: '1.2rem', letterSpacing: '0.04em' }}>
              {teamsPerGroup}
            </span>
            <span className="font-display text-slate-500 block" style={{ fontSize: '0.52rem', letterSpacing: '0.08em' }}>
              TEAMS PER GROUP
            </span>
          </div>
        </div>
      </div>

      {/* ── Grid Layout ── */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-4"
      >
        {groups.map((group, groupIdx) => {
          const currentActiveGroupIdx = Math.floor(selectionHistory.length / teamsPerGroup);
          const isActive = groupIdx === currentActiveGroupIdx;
          const isFilled = group.teams.length === teamsPerGroup;

          return (
            <motion.div
              key={group.name}
              variants={cardVariants}
              className="relative p-6 overflow-hidden flex flex-col"
              style={{
                background: isActive ? 'linear-gradient(160deg, #160808 0%, #0B0303 100%)' : 'var(--surface)',
                border: isActive ? '1px solid #DC2626' : '1px solid var(--border-subtle)',
                boxShadow: isActive ? '0 0 30px rgba(220,38,38,0.1)' : 'none',
                borderRadius: 4,
                minHeight: 520,
              }}
            >
              {/* Decorative Tech Corners */}
              <div className="absolute top-0 left-0 w-3 h-3" style={{ borderTop: `2px solid ${isActive ? '#DC2626' : 'var(--border)'}`, borderLeft: `2px solid ${isActive ? '#DC2626' : 'var(--border)'}` }} />
              <div className="absolute top-0 right-0 w-3 h-3" style={{ borderTop: `2px solid ${isActive ? '#DC2626' : 'var(--border)'}`, borderRight: `2px solid ${isActive ? '#DC2626' : 'var(--border)'}` }} />
              <div className="absolute bottom-0 left-0 w-3 h-3" style={{ borderBottom: `2px solid ${isActive ? '#DC2626' : 'var(--border)'}`, borderLeft: `2px solid ${isActive ? '#DC2626' : 'var(--border)'}` }} />
              <div className="absolute bottom-0 right-0 w-3 h-3" style={{ borderBottom: `2px solid ${isActive ? '#DC2626' : 'var(--border)'}`, borderRight: `2px solid ${isActive ? '#DC2626' : 'var(--border)'}` }} />

              {/* Group Header */}
              <div className="flex items-center justify-between mb-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                <div>
                  <h3 className="font-display font-black text-lg text-white tracking-wide">
                    {group.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Users size={10} className={isActive ? 'text-red-500' : 'text-slate-500'} />
                    <span className="font-display font-bold text-slate-500" style={{ fontSize: '0.52rem', letterSpacing: '0.08em' }}>
                      {group.teams.length} / {teamsPerGroup} TEAMS
                    </span>
                  </div>
                </div>
                <div>
                  {isActive ? (
                    <span className="font-display font-black text-red-500 animate-pulse text-xs" style={{ letterSpacing: '0.08em' }}>
                      ACTIVE
                    </span>
                  ) : isFilled ? (
                    <span className="font-display font-black text-green-500 text-xs" style={{ letterSpacing: '0.08em' }}>
                      FILLED
                    </span>
                  ) : (
                    <span className="font-display font-black text-slate-600 text-xs" style={{ letterSpacing: '0.08em' }}>
                      STANDBY
                    </span>
                  )}
                </div>
              </div>

              {/* Teams List (Uncompressed Columns) */}
              <div className="flex flex-col gap-3 flex-grow">
                {Array.from({ length: teamsPerGroup }).map((_, slotIdx) => {
                  const team = group.teams[slotIdx];
                  if (team) {
                    const color = CLAN_COLORS[team.clan] || '#DC2626';
                    return (
                      <motion.div
                        key={team.id}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: slotIdx * 0.04 }}
                        className="p-3 relative overflow-hidden flex items-center justify-between"
                        style={{
                          background: 'rgba(255,255,255,0.015)',
                          border: '1px solid var(--border-subtle)',
                          borderLeft: `3px solid ${color}`,
                          borderRadius: 2
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-display text-slate-600 font-bold" style={{ fontSize: '0.62rem' }}>
                            {String(slotIdx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-body font-bold text-white text-[0.82rem] tracking-wide">
                            {team.team}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Shield size={9} style={{ color }} />
                          <span className="font-display font-black text-[0.62rem]" style={{ color, letterSpacing: '0.08em' }}>
                            {team.clan.toUpperCase()}
                          </span>
                        </div>
                      </motion.div>
                    );
                  } else {
                    return (
                      <div
                        key={`empty-${slotIdx}`}
                        className="py-3 px-4 flex items-center justify-center"
                        style={{
                          background: 'transparent',
                          border: '1px dashed rgba(255,255,255,0.02)',
                          borderRadius: 2
                        }}
                      >
                        <span className="font-display text-slate-600 text-[0.52rem] font-bold" style={{ letterSpacing: '0.12em', opacity: isActive ? 0.5 : 0.2 }}>
                          SLOT {slotIdx + 1} TBD
                        </span>
                      </div>
                    );
                  }
                })}
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}
