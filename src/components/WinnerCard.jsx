import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, RotateCcw, Zap, Shield, X } from 'lucide-react';
import Badge, { CLAN_COLORS } from './Badge';
import Button from './Button';

export default function WinnerCard({ winner, currentRound, selectionCount, onConfirm, onRespin, isAutoDrafting }) {
  const [phase, setPhase] = useState(0); // 0=blank 1=flash 2=content 3=ready
  const clanColor = CLAN_COLORS[winner?.clan] || '#DC2626';

  useEffect(() => {
    if (!winner) { setPhase(0); return; }
    setPhase(1);
    const t1 = setTimeout(() => setPhase(2), 300);
    const t2 = setTimeout(() => setPhase(3), 700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [winner?.id]);

  if (!winner) return null;

  return (
    <AnimatePresence>
      {/* ── Full-screen backdrop ── */}
      <motion.div
        key="overlay"
        className="fixed inset-0 flex items-center justify-center"
        style={{ zIndex: 999, background: 'rgba(4,5,8,0.92)', backdropFilter: 'blur(12px)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Flash burst on entry */}
        {phase === 1 && (
          <motion.div
            className="absolute inset-0"
            style={{ background: `radial-gradient(circle at 50% 50%, ${clanColor}22 0%, transparent 70%)` }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 2, 3] }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        )}

        {/* Animated horizontal scan lines (background atmosphere) */}
        {[0.2, 0.45, 0.72].map((pos, i) => (
          <motion.div
            key={i}
            className="absolute left-0 right-0 pointer-events-none"
            style={{
              height: 1,
              top: `${pos * 100}%`,
              background: `linear-gradient(90deg, transparent 0%, ${clanColor}18 40%, ${clanColor}40 50%, ${clanColor}18 60%, transparent 100%)`,
            }}
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 3 + i * 0.7, repeat: Infinity, ease: 'linear', delay: i * 0.8 }}
          />
        ))}

        {/* ── Main result card ── */}
        <motion.div
          key={winner.id}
          className="relative overflow-hidden"
          style={{
            width: 520,
            background: 'linear-gradient(160deg, #0E1019 0%, #07080E 60%, #0A0B12 100%)',
            border: `1px solid ${clanColor}55`,
            boxShadow: `0 0 80px ${clanColor}25, 0 0 160px ${clanColor}10, inset 0 0 60px rgba(0,0,0,0.7)`,
            clipPath: 'polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px)',
          }}
          initial={{ opacity: 0, y: 60, scale: 0.88 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22, delay: 0.1 }}
        >
          {/* Fine grid background */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }} />

          {/* Clan-color glow beam (top) */}
          <div className="absolute top-0 left-0 right-0" style={{ height: 2, background: `linear-gradient(90deg, transparent, ${clanColor}, transparent)` }} />

          {/* Animated scanner line */}
          <motion.div
            className="absolute left-0 right-0 pointer-events-none"
            style={{ height: '2px', background: `linear-gradient(90deg, transparent, ${clanColor}66, transparent)`, zIndex: 1 }}
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
          />

          {/* Decorative corner ornaments */}
          <div className="absolute top-0 left-0 w-5 h-5" style={{ borderTop: `2px solid ${clanColor}`, borderLeft: `2px solid ${clanColor}` }} />
          <div className="absolute top-0 right-0 w-5 h-5" style={{ borderTop: `2px solid ${clanColor}`, borderRight: `2px solid ${clanColor}` }} />
          <div className="absolute bottom-0 left-0 w-5 h-5" style={{ borderBottom: `2px solid ${clanColor}`, borderLeft: `2px solid ${clanColor}` }} />
          <div className="absolute bottom-0 right-0 w-5 h-5" style={{ borderBottom: `2px solid ${clanColor}`, borderRight: `2px solid ${clanColor}` }} />

          {/* Close button at top right */}
          <button
            onClick={onRespin}
            style={{
              position: 'absolute',
              top: 16,
              right: 16,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-dim)',
              padding: 4,
              transition: 'color 0.15s',
              zIndex: 10
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-dim)'}
          >
            <X size={16} />
          </button>

          <div className="relative px-10 py-8" style={{ zIndex: 2 }}>

            {/* ── Telemetry bar ── */}
            <div className="flex items-center justify-between mb-7">
              <div className="flex items-center gap-2">
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: '#22C55E', boxShadow: '0 0 6px #22C55E' }}
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                <span className="font-display" style={{ color: 'var(--text-dim)', fontSize: '0.48rem', letterSpacing: '0.18em' }}>
                  TRANSMISSION SECURE · DRAFT ENGINE LOCKED
                </span>
              </div>
              <span className="font-display font-bold" style={{ color: clanColor, fontSize: '0.52rem', letterSpacing: '0.14em' }}>
                ID:{String(winner.id).padStart(4, '0')}
              </span>
            </div>

            {/* ── System tag ── */}
            <div className="text-center mb-6">
              <motion.span
                className="font-display inline-block px-4 py-1"
                style={{
                  fontSize: '0.52rem',
                  letterSpacing: '0.26em',
                  color: clanColor,
                  background: `${clanColor}12`,
                  border: `1px solid ${clanColor}30`,
                  boxShadow: `0 0 12px ${clanColor}20`,
                }}
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                ◉&nbsp;&nbsp;SYSTEM LOCK · SELECTION CONFIRMED
              </motion.span>
            </div>

            {/* ── Hero: Team Name ── */}
            <div className="text-center mb-6">
              <div className="font-display font-black" style={{ fontSize: '0.48rem', color: 'var(--text-dim)', letterSpacing: '0.25em', marginBottom: 8 }}>
                SELECTED TEAM
              </div>
              <motion.h1
                className="font-display font-black"
                style={{
                  fontSize: '3.2rem',
                  letterSpacing: '0.04em',
                  lineHeight: 1,
                  background: `linear-gradient(90deg, ${clanColor}, #fff, ${clanColor})`,
                  backgroundSize: '200% auto',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  filter: `drop-shadow(0 0 20px ${clanColor}66)`,
                }}
                animate={{ backgroundPosition: ['0% center', '200% center'] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              >
                {winner.team.toUpperCase()}
              </motion.h1>
            </div>

            {/* ── Clan badge ── */}
            <div className="flex flex-col items-center gap-2 mb-8">
              <span className="font-display" style={{ fontSize: '0.44rem', color: 'var(--text-dim)', letterSpacing: '0.2em' }}>CLAN AFFILIATION</span>
              <div className="flex items-center gap-2 px-4 py-2" style={{
                background: `${clanColor}10`,
                border: `1px solid ${clanColor}30`,
                borderRadius: 2,
              }}>
                <Shield size={10} style={{ color: clanColor }} />
                <span className="font-display font-bold" style={{ fontSize: '0.75rem', color: clanColor, letterSpacing: '0.12em' }}>
                  {winner.clan?.toUpperCase()}
                </span>
              </div>
            </div>

            {/* ── Divider ── */}
            <div className="mb-7" style={{ height: 1, background: `linear-gradient(90deg, transparent, ${clanColor}40, transparent)` }} />

            {/* ── Stats row ── */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: 'ROUND', value: `R${String(currentRound).padStart(2,'0')}`, icon: Zap },
                { label: 'DRAFT PICK', value: `#${String(selectionCount + 1).padStart(3,'0')}`, icon: null },
                { label: 'STATUS', value: 'LOCKED', icon: Shield },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 py-3 px-2" style={{
                  background: '#0A0B1288',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 2,
                }}>
                  <span className="font-display" style={{ fontSize: '0.42rem', color: 'var(--text-dim)', letterSpacing: '0.18em' }}>{label}</span>
                  <span className="font-display font-black text-white" style={{ fontSize: '0.88rem', letterSpacing: '0.06em' }}>{value}</span>
                </div>
              ))}
            </div>

            {/* ── Action buttons ── */}
            <AnimatePresence>
              {phase >= 3 && (
                <motion.div
                  className="flex gap-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <button
                    onClick={onConfirm}
                    className="flex-1 flex items-center justify-center gap-2.5 font-display font-bold relative overflow-hidden"
                    style={{
                      padding: '14px 24px',
                      fontSize: '0.68rem',
                      letterSpacing: '0.14em',
                      color: '#fff',
                      background: `linear-gradient(135deg, ${clanColor}dd, ${clanColor}88)`,
                      border: `1px solid ${clanColor}`,
                      boxShadow: `0 0 20px ${clanColor}44, inset 0 1px 0 rgba(255,255,255,0.08)`,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)',
                    }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = `0 0 32px ${clanColor}66, inset 0 1px 0 rgba(255,255,255,0.12)`}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = `0 0 20px ${clanColor}44, inset 0 1px 0 rgba(255,255,255,0.08)`}
                  >
                    <CheckCircle2 size={14} />
                    {isAutoDrafting ? 'AUTO-CONFIRMING...' : 'CONFIRM SELECTION'}
                    {isAutoDrafting && (
                      <motion.div
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          height: 3,
                          background: '#22C55E',
                        }}
                        initial={{ width: '100%' }}
                        animate={{ width: '0%' }}
                        transition={{ duration: 2.0, ease: 'linear' }}
                      />
                    )}
                  </button>
                  <button
                    onClick={onRespin}
                    className="flex items-center justify-center gap-2 font-display font-semibold"
                    style={{
                      padding: '14px 20px',
                      fontSize: '0.65rem',
                      letterSpacing: '0.12em',
                      color: '#F87171',
                      background: 'rgba(220,38,38,0.08)',
                      border: '1px solid rgba(220,38,38,0.35)',
                      boxShadow: '0 0 12px rgba(220,38,38,0.15)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.16)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(220,38,38,0.3)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.08)'; e.currentTarget.style.boxShadow = '0 0 12px rgba(220,38,38,0.15)'; }}
                  >
                    <RotateCcw size={13} />
                    RE-SPIN
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
