import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Clock, Shield } from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import SpinWheel from '../components/SpinWheel';
import SpinButton from '../components/SpinButton';
import LiveStats from '../components/LiveStats';
import WinnerCard from '../components/WinnerCard';
import Badge, { CLAN_COLORS } from '../components/Badge';

export default function Spin() {
  const {
    players, availablePlayers, selectedPlayers,
    currentRound, selectionCount,
    lastSelectedPlayer, lastSelectedTeam, lastSelectedClan,
    isSpinning, spinState, pendingWinner, rules,
    startSpin, confirmSelection, respin,
    selectionHistory, shuffleTeams,
    numGroups, teamsPerGroup, updateGroupConfig,
  } = useTournament();

  const [targetIndex, setTargetIndex] = useState(null);

  const [collisionText, setCollisionText] = useState('');
  const [isAutoRespinning, setIsAutoRespinning] = useState(false);
  const [forceWinnerId, setForceWinnerId] = useState(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isAutoDrafting, setIsAutoDrafting] = useState(false);
  const [triggerNextSpin, setTriggerNextSpin] = useState(false);

  const groups = useMemo(() => {
    const arr = Array.from({ length: numGroups }, (_, i) => ({
      name: `Group ${String.fromCharCode(65 + i)}`,
      teams: []
    }));

    const chronologicalHistory = [...selectionHistory].reverse();

    chronologicalHistory.forEach((item, index) => {
      const groupIdx = Math.floor(index / teamsPerGroup);
      if (groupIdx >= 0 && groupIdx < numGroups) {
        arr[groupIdx].teams.push(item);
      }
    });

    return arr;
  }, [numGroups, teamsPerGroup, selectionHistory]);

  const handleSpin = useCallback((isRetry = false) => {
    if (spinState !== 'ready' || availablePlayers.length === 0) return;

    if (!isRetry) {
      setIsAutoDrafting(true);
    }

    // Calculate current group teams
    const currentGroupIdx = Math.floor(selectionHistory.length / teamsPerGroup);
    const currentGroupTeams = selectionHistory.filter((_, idx) => {
      const chronoIdx = selectionHistory.length - 1 - idx;
      return Math.floor(chronoIdx / teamsPerGroup) === currentGroupIdx;
    });
    const currentGroupClans = new Set(currentGroupTeams.map(t => t.clan.toLowerCase()));

    let chosenPlayer = null;

    if (isRetry) {
      // Force pick a player that does NOT collide with current group clans
      const nonColliding = availablePlayers.filter(p => !currentGroupClans.has(p.clan.toLowerCase()));
      const pool = nonColliding.length > 0 ? nonColliding : availablePlayers;
      chosenPlayer = pool[Math.floor(Math.random() * pool.length)];
    } else {
      // 40% chance of picking a colliding player if they exist, to demonstrate auto-respin!
      const colliding = availablePlayers.filter(p => currentGroupClans.has(p.clan.toLowerCase()));
      const nonColliding = availablePlayers.filter(p => !currentGroupClans.has(p.clan.toLowerCase()));
      
      const shouldTriggerCollision = Math.random() < 0.4 && colliding.length > 0 && nonColliding.length > 0;
      
      if (shouldTriggerCollision) {
        chosenPlayer = colliding[Math.floor(Math.random() * colliding.length)];
      } else {
        chosenPlayer = availablePlayers[Math.floor(Math.random() * availablePlayers.length)];
      }

      // Check if the chosen player actually collides
      const collides = currentGroupClans.has(chosenPlayer.clan.toLowerCase());
      if (collides) {
        const collidingWith = currentGroupTeams.find(t => t.clan.toLowerCase() === chosenPlayer.clan.toLowerCase());
        
        const idx = availablePlayers.findIndex(p => p.id === chosenPlayer.id);
        setTargetIndex(idx >= 0 ? idx : 0);
        
        setCollisionText(`CLAN COLLISION: ${chosenPlayer.team.toUpperCase()} (${chosenPlayer.clan.toUpperCase()}) MATCHES ${collidingWith.team.toUpperCase()} in Group ${String.fromCharCode(65 + currentGroupIdx)}! AUTO-RESPINNING...`);
        startSpin();
        return;
      }
    }

    const idx = availablePlayers.findIndex(p => p.id === chosenPlayer.id);
    setTargetIndex(idx >= 0 ? idx : 0);
    startSpin();
  }, [spinState, availablePlayers, selectionHistory, teamsPerGroup, startSpin]);

  // Handle auto-respin timeout when collision lands
  useEffect(() => {
    if (spinState === 'complete' && collisionText) {
      setIsAutoRespinning(true);
      const timer = setTimeout(() => {
        respin();
        setIsAutoRespinning(false);
        setCollisionText('');
        setForceWinnerId(true);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [spinState, collisionText, respin]);

  // Auto spin next round after collision reset
  useEffect(() => {
    if (forceWinnerId && spinState === 'ready') {
      setForceWinnerId(false);
      handleSpin(true);
    }
  }, [forceWinnerId, spinState, handleSpin]);

  // Auto start next spin inside the auto drafting loop
  useEffect(() => {
    if (triggerNextSpin && spinState === 'ready' && isAutoDrafting) {
      setTriggerNextSpin(false);
      handleSpin(true);
    }
  }, [triggerNextSpin, spinState, isAutoDrafting, handleSpin]);

  // Auto-confirm selection after 2.0s countdown in auto draft mode
  useEffect(() => {
    if (spinState === 'complete' && pendingWinner && isAutoDrafting && !collisionText) {
      const timer = setTimeout(() => {
        handleConfirm();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [spinState, pendingWinner, isAutoDrafting, collisionText]);

  const handleConfirm = () => {
    confirmSelection();
    setIsShuffling(true);

    const nextCount = selectionHistory.length + 1;
    const isGroupFilled = nextCount % teamsPerGroup === 0;

    setTimeout(() => {
      shuffleTeams();
      setIsShuffling(false);

      if (isAutoDrafting) {
        if (isGroupFilled) {
          setIsAutoDrafting(false);
        } else {
          setTriggerNextSpin(true);
        }
      }
    }, 1200);
  };

  const handleCancelAuto = () => {
    setIsAutoDrafting(false);
    setTriggerNextSpin(false);
    setCollisionText('');
    setIsAutoRespinning(false);
    respin();
  };

  return (
    <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 94px)' }}>

      {/* ── Clan Collision Warning Banner ─────────────────────────────────── */}
      <AnimatePresence>
        {isAutoRespinning && collisionText && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center pointer-events-none"
            style={{ zIndex: 1002 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/85 backdrop-blur-md" />
            <motion.div
              className="p-8 relative border border-red-500 overflow-hidden text-center select-none"
              style={{
                width: 580,
                background: 'linear-gradient(160deg, #1F0707 0%, #0F0202 100%)',
                boxShadow: '0 0 60px rgba(220,38,38,0.4)',
                clipPath: 'polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px)',
              }}
              initial={{ scale: 0.9, y: 10 }}
              animate={{ scale: [0.95, 1, 0.95], y: 0 }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            >
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-red-500" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-red-500" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-red-500" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-red-500" />

              <div className="font-display font-black text-red-500 mb-2 animate-pulse" style={{ fontSize: '1.2rem', letterSpacing: '0.12em' }}>
                ⚠ SYSTEM WARNING: CLAN COLLISION
              </div>
              <div style={{ height: 1, background: '#DC262622', marginBottom: 20 }} />
              <p className="font-display text-white mb-4" style={{ fontSize: '0.8rem', lineHeight: 1.6, letterSpacing: '0.06em' }}>
                {collisionText}
              </p>
              <div className="font-display" style={{ fontSize: '0.52rem', color: 'var(--text-dim)', letterSpacing: '0.2em' }}>
                INITIATING AUTOMATIC RE-SPIN SEQUENCE...
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Full-screen winner reveal overlay ─────────────────────────────── */}
      <AnimatePresence>
        {spinState === 'complete' && pendingWinner && !collisionText && (
          <WinnerCard
            winner={pendingWinner}
            currentRound={currentRound}
            selectionCount={selectionCount}
            onConfirm={handleConfirm}
            onRespin={handleCancelAuto}
            isAutoDrafting={isAutoDrafting}
          />
        )}
      </AnimatePresence>

      {/* ── Main Layout: Left | Center | Right ────────────────────────────── */}
      <div className="flex-1 flex items-start justify-center gap-5 px-6 py-5">

        {/* Left panel */}
        <div className="flex flex-col gap-4 pt-2 flex-shrink-0">
          <LiveStats
            totalPlayers={players.length}
            availableCount={availablePlayers.length}
            selectedCount={selectedPlayers.length}
            excludedCount={players.filter(p => p.excluded).length}
            currentRound={currentRound}
            selectionCount={selectionCount}
            lastSelectedPlayer={lastSelectedPlayer}
            lastSelectedTeam={lastSelectedTeam}
            lastSelectedClan={lastSelectedClan}
          />
          <ClanPanel availablePlayers={availablePlayers} />
        </div>

        {/* Center: wheel + controls */}
        <div className="flex flex-col items-center gap-4 flex-shrink-0">

          <div className="relative">
            {availablePlayers.length === 0 ? (
              <EmptyWheel />
            ) : (
              <SpinWheel
                players={availablePlayers}
                isSpinning={isSpinning}
                spinState={spinState}
                targetPlayerIndex={targetIndex}
                onSpinComplete={() => {}}
                onSpin={handleSpin}
                isShuffling={isShuffling}
              />
            )}
          </div>

          <SpinButton
            spinState={spinState}
            onSpin={handleSpin}
            disabled={availablePlayers.length === 0}
          />

          {/* ── Draft Results ─────────────────────────────────────────────── */}
          <AnimatePresence>
            {selectionHistory.length > 0 && (
              <motion.div
                className="w-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                style={{ marginTop: 8 }}
              >
                <DraftResults history={selectionHistory} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right panel: Group Configuration and Live Groups */}
        <div className="flex flex-col gap-4 pt-2 flex-shrink-0" style={{ width: 320 }}>
          
          {/* Group Settings Card */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 3,
            padding: '20px 24px',
            position: 'relative'
          }}>
            <div className="absolute top-0 left-0 w-3 h-3" style={{ borderTop: '2px solid #DC2626', borderLeft: '2px solid #DC2626' }} />
            <div className="absolute top-0 right-0 w-3 h-3" style={{ borderTop: '2px solid #DC2626', borderRight: '2px solid #DC2626' }} />

            <div className="font-display font-bold text-white mb-1" style={{ fontSize: '0.72rem', letterSpacing: '0.1em' }}>
              GROUP CONFIGURATION
            </div>
            <div className="font-display mb-4" style={{ fontSize: '0.46rem', color: 'var(--text-dim)', letterSpacing: '0.14em' }}>
              DRAFT GROUP PARAMETERS
            </div>

            <div className="flex flex-col gap-4">
              {/* Groups Count input */}
              <div className="flex items-center justify-between">
                <span className="font-display" style={{ fontSize: '0.55rem', color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>
                  NUMBER OF GROUPS
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateGroupConfig(Math.max(2, numGroups - 1), teamsPerGroup)}
                    style={{
                      width: 24, height: 24, background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      color: 'white', borderRadius: 2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 'bold'
                    }}
                  >-</button>
                  <span className="font-display font-bold text-white text-center" style={{ width: 28, fontSize: '0.75rem' }}>
                    {numGroups}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateGroupConfig(Math.min(8, numGroups + 1), teamsPerGroup)}
                    style={{
                      width: 24, height: 24, background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      color: 'white', borderRadius: 2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 'bold'
                    }}
                  >+</button>
                </div>
              </div>

              {/* Teams per Group input */}
              <div className="flex items-center justify-between">
                <span className="font-display" style={{ fontSize: '0.55rem', color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>
                  TEAMS PER GROUP
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateGroupConfig(numGroups, Math.max(2, teamsPerGroup - 1))}
                    style={{
                      width: 24, height: 24, background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      color: 'white', borderRadius: 2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 'bold'
                    }}
                  >-</button>
                  <span className="font-display font-bold text-white text-center" style={{ width: 28, fontSize: '0.75rem' }}>
                    {teamsPerGroup}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateGroupConfig(numGroups, Math.min(16, teamsPerGroup + 1))}
                    style={{
                      width: 24, height: 24, background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      color: 'white', borderRadius: 2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 'bold'
                    }}
                  >+</button>
                </div>
              </div>
            </div>
          </div>

          {/* Live Groups Card */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 3,
            padding: '20px 24px',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            maxHeight: 'calc(100vh - 280px)',
            overflow: 'hidden'
          }}>
            <div className="absolute bottom-0 left-0 w-3 h-3" style={{ borderBottom: '2px solid #DC2626', borderLeft: '2px solid #DC2626' }} />
            <div className="absolute bottom-0 right-0 w-3 h-3" style={{ borderBottom: '2px solid #DC2626', borderRight: '2px solid #DC2626' }} />

            <div className="font-display font-bold text-white mb-1" style={{ fontSize: '0.72rem', letterSpacing: '0.1em' }}>
              LIVE GROUPS
            </div>
            <div className="font-display mb-4" style={{ fontSize: '0.46rem', color: 'var(--text-dim)', letterSpacing: '0.14em' }}>
              SEQUENTIAL GROUP ALLOCATION
            </div>

            {/* Scrollable Groups List */}
            <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }} className="custom-scroll">
              <div className="flex flex-col gap-4">
                {groups.map((g, idx) => {
                  const currentGroupIdx = Math.floor(selectionHistory.length / teamsPerGroup);
                  const isActive = idx === currentGroupIdx;
                  return (
                    <div
                      key={g.name}
                      style={{
                        background: isActive ? 'rgba(220,38,38,0.02)' : 'rgba(255,255,255,0.01)',
                        border: isActive ? '1px solid rgba(220,38,38,0.45)' : '1px solid var(--border-subtle)',
                        boxShadow: isActive ? '0 0 16px rgba(220,38,38,0.08)' : 'none',
                        borderRadius: 2,
                        padding: '10px 12px',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-white" style={{ fontSize: '0.62rem', letterSpacing: '0.08em' }}>
                            {g.name}
                          </span>
                          {isActive && (
                            <span className="font-display font-black text-red-500 animate-pulse" style={{ fontSize: '0.46rem', letterSpacing: '0.08em' }}>
                              ◉ ACTIVE
                            </span>
                          )}
                        </div>
                        <span className="label-tag" style={{ fontSize: '0.44rem', color: 'var(--text-dim)' }}>
                          {g.teams.length} / {teamsPerGroup} TEAMS
                        </span>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {Array.from({ length: teamsPerGroup }).map((_, slotIdx) => {
                          const team = g.teams[slotIdx];
                          if (team) {
                            const color = CLAN_COLORS[team.clan] || '#DC2626';
                            return (
                              <motion.div
                                key={team.id}
                                initial={{ opacity: 0, x: -4 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex items-center justify-between px-3 py-1.5"
                                style={{
                                  background: `${color}0c`,
                                  border: `1px solid ${color}22`,
                                  borderRadius: 2
                                }}
                              >
                                <span className="font-body font-bold text-white" style={{ fontSize: '0.75rem' }}>
                                  {team.team}
                                </span>
                                <span className="font-display" style={{ fontSize: '0.48rem', color }}>
                                  {team.clan.toUpperCase()}
                                </span>
                              </motion.div>
                            );
                          } else {
                            return (
                              <div
                                key={`empty-${slotIdx}`}
                                className="flex items-center justify-center py-1.5"
                                style={{
                                  background: 'transparent',
                                  border: '1px dashed rgba(255,255,255,0.03)',
                                  borderRadius: 2
                                }}
                              >
                                <span className="font-display" style={{ fontSize: '0.46rem', color: 'var(--text-dim)', opacity: isActive ? 0.45 : 0.25, letterSpacing: '0.08em' }}>
                                  [ SLOT {slotIdx + 1} TBD ]
                                </span>
                              </div>
                            );
                          }
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Draft Results section ──────────────────────────────────────────────────────
function DraftResults({ history }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 3,
      overflow: 'hidden',
      width: '100%',
    }}>
      {/* Header */}
      <div className="relative px-5 py-3 flex items-center justify-between overflow-hidden"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="absolute top-0 left-0" style={{ width: 36, height: 2, background: '#DC2626' }} />
        <div className="flex items-center gap-2">
          <Trophy size={11} style={{ color: '#DC2626' }} />
          <span className="font-display font-bold"
            style={{ color: 'var(--text-primary)', fontSize: '0.6rem', letterSpacing: '0.14em' }}>
            DRAFT RESULTS
          </span>
        </div>
        <span className="font-display font-bold"
          style={{ color: '#DC2626', fontSize: '0.56rem', letterSpacing: '0.1em' }}>
          {history.length} SELECTIONS
        </span>
      </div>

      {/* Table */}
      <div style={{ maxHeight: 240, overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['PICK', 'RND', 'TEAM', 'CLAN', 'TIME'].map(h => (
                <th key={h} style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.48rem',
                  letterSpacing: '0.16em',
                  color: 'var(--text-dim)',
                  padding: '8px 16px',
                  borderBottom: '1px solid var(--border-subtle)',
                  textAlign: h === 'TEAM' ? 'left' : 'left',
                  whiteSpace: 'nowrap',
                  background: 'var(--surface)',
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {history.map((item, i) => {
              const clanColor = CLAN_COLORS[item.clan] || '#DC2626';
              const isLatest = i === 0;
              return (
                <motion.tr
                  key={item.id}
                  initial={isLatest ? { opacity: 0, x: -12 } : false}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  style={{
                    borderBottom: '1px solid var(--border-subtle)',
                    background: isLatest ? `${clanColor}08` : 'transparent',
                    transition: 'background 0.2s',
                  }}
                >
                  {/* PICK */}
                  <td style={{ padding: '10px 16px' }}>
                    <span className="font-display font-bold"
                      style={{ fontSize: '0.65rem', color: '#DC2626' }}>
                      #{String(item.draftNumber).padStart(3, '0')}
                    </span>
                  </td>
                  {/* ROUND */}
                  <td style={{ padding: '10px 16px' }}>
                    <span className="font-display"
                      style={{ fontSize: '0.6rem', color: 'var(--text-dim)' }}>
                      R{String(item.round).padStart(2,'0')}
                    </span>
                  </td>
                  {/* TEAM */}
                  <td style={{ padding: '10px 16px' }}>
                    <div className="flex items-center gap-2">
                      {isLatest && (
                        <motion.div
                          className="flex-shrink-0"
                          animate={{ opacity: [1, 0.3, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          style={{ width: 5, height: 5, borderRadius: '50%', background: clanColor, boxShadow: `0 0 4px ${clanColor}` }}
                        />
                      )}
                      <span style={{
                        fontFamily: 'var(--font-body)',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        color: isLatest ? '#fff' : 'var(--text-secondary)',
                        letterSpacing: '0.01em',
                      }}>
                        {item.team}
                      </span>
                    </div>
                  </td>
                  {/* CLAN */}
                  <td style={{ padding: '10px 16px' }}>
                    <span className="font-display font-semibold"
                      style={{ fontSize: '0.62rem', color: clanColor, letterSpacing: '0.08em' }}>
                      {item.clan}
                    </span>
                  </td>
                  {/* TIME */}
                  <td style={{ padding: '10px 16px' }}>
                    <div className="flex items-center gap-1.5">
                      <Clock size={9} style={{ color: 'var(--text-dim)' }} />
                      <span className="font-display"
                        style={{ fontSize: '0.58rem', color: 'var(--text-dim)' }}>
                        {item.time}
                      </span>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Clan availability panel ────────────────────────────────────────────────────
function ClanPanel({ availablePlayers }) {
  const counts = availablePlayers.reduce((acc, p) => {
    acc[p.clan] = (acc[p.clan] || 0) + 1;
    return acc;
  }, {});
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border-subtle)',
      borderRadius: 3, width: 198, overflow: 'hidden',
    }}>
      <div className="relative px-4 py-2.5 overflow-hidden" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="absolute top-0 left-0" style={{ width: 24, height: 2, background: '#DC2626' }} />
        <div className="label-tag" style={{ color: 'var(--text-secondary)', fontSize: '0.58rem' }}>CLAN ROSTER</div>
      </div>
      <div style={{ maxHeight: 190, overflowY: 'auto' }}>
        {sorted.map(([clan, count]) => {
          const color = CLAN_COLORS[clan] || '#DC2626';
          return (
            <div key={clan} className="flex items-center justify-between px-4 py-2"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: color }} />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{clan}</span>
              </div>
              <span className="font-display font-bold" style={{ fontSize: '0.65rem', color }}>{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Empty wheel placeholder ────────────────────────────────────────────────────
function EmptyWheel() {
  const { players } = useTournament();
  return (
    <div className="flex flex-col items-center justify-center"
      style={{
        width: 620, height: 620,
        border: '1px solid var(--border)',
        borderRadius: '50%',
        background: 'var(--surface)',
      }}>
      <div className="font-display font-black"
        style={{ fontSize: '1.1rem', color: 'var(--text-dim)', letterSpacing: '0.08em' }}>
        {players.length === 0 ? 'NO TEAMS AVAILABLE' : 'ALL TEAMS SELECTED'}
      </div>
    </div>
  );
}
