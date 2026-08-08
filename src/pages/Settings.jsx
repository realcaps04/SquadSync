import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Settings2, ShieldCheck } from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import Button from '../components/Button';
import Modal from '../components/Modal';

export default function Settings() {
  const { rules, toggleRule, spinConfig, updateSpinConfig, currentRound, resetTournament } = useTournament();
  const [showResetModal, setShowResetModal] = useState(false);

  const handleReset = () => { resetTournament(); setShowResetModal(false); };

  return (
    <motion.div className="min-h-screen px-8 py-8 mx-auto" style={{ maxWidth: 600, margin: '0 auto' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="mb-7 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div style={{ width: 20, height: 1, background: '#DC2626' }} />
          <span className="section-label" style={{ fontSize: '0.55rem' }}>CONFIGURATION</span>
        </div>
        <h1 className="font-display font-black text-white"
          style={{ fontSize: '1.8rem', letterSpacing: '0.06em' }}>
          TOURNAMENT <span style={{ color: '#DC2626', textShadow: '0 0 16px #DC262444' }}>SETTINGS</span>
        </h1>
      </div>

      {/* ── Wheel Config ─────────────────────────────────────────────────────── */}
      <Section icon={Settings2} title="WHEEL CONFIGURATION">
        <SliderRow
          label="SPIN DURATION"
          min={2} max={8} step={0.5}
          value={spinConfig.duration / 1000}
          onChange={v => updateSpinConfig({ duration: v * 1000 })}
          format={v => `${v.toFixed(1)}s`}
        />
        <SliderRow
          label="ANIMATION INTENSITY"
          min={0.5} max={1.5} step={0.1}
          value={spinConfig.animationIntensity}
          onChange={v => updateSpinConfig({ animationIntensity: v })}
          format={v => `${(v * 100).toFixed(0)}%`}
        />
        <SliderRow
          label="MINIMUM SPINS"
          min={3} max={15} step={1}
          value={spinConfig.minSpins}
          onChange={v => updateSpinConfig({ minSpins: v })}
          format={v => `${v}×`}
        />
        <ToggleRow
          label="WINNER REVEAL"
          enabled={spinConfig.winnerReveal}
          onToggle={() => updateSpinConfig({ winnerReveal: !spinConfig.winnerReveal })}
        />
      </Section>

      {/* ── Selection Rules ──────────────────────────────────────────────────── */}
      <Section icon={ShieldCheck} title="SELECTION RULES">
        {[
          { key: 'teamProtection',   label: 'AVOID SAME TEAM'   },
          { key: 'clanProtection',   label: 'AVOID SAME CLAN'   },
          { key: 'playerProtection', label: 'EXCLUDE SELECTED'  },
          { key: 'autoRespin',       label: 'AUTO RE-SPIN'      },
          { key: 'teamBalancing',    label: 'TEAM BALANCING'    },
          { key: 'manualExclusions', label: 'MANUAL EXCLUSIONS' },
        ].map(r => (
          <ToggleRow
            key={r.key}
            label={r.label}
            enabled={rules[r.key]}
            onToggle={() => toggleRule(r.key)}
          />
        ))}
      </Section>

      {/* ── Tournament Management ────────────────────────────────────────────── */}
      <Section icon={RotateCcw} title="TOURNAMENT MANAGEMENT">
        {/* Current round display */}
        <div className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <span className="label-tag" style={{ color: 'var(--text-dim)', fontSize: '0.62rem' }}>
            CURRENT ROUND
          </span>
          <span className="font-display font-black"
            style={{ fontSize: '1.4rem', color: 'var(--warning)', textShadow: '0 0 10px #F59E0B33' }}>
            0{currentRound}
          </span>
        </div>

        {/* Reset */}
        <div className="px-5 py-4">
          <div className="label-tag mb-1" style={{ color: '#DC2626', fontSize: '0.6rem' }}>
            RESET TOURNAMENT
          </div>
          <div className="mb-3" style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
            Clear all selections and restore all teams to available status.
          </div>
          <Button variant="danger" icon={RotateCcw} onClick={() => setShowResetModal(true)}>
            RESET TOURNAMENT
          </Button>
        </div>
      </Section>

      {/* ── Reset Modal ──────────────────────────────────────────────────────── */}
      <Modal isOpen={showResetModal} onClose={() => setShowResetModal(false)} title="RESET TOURNAMENT?">
        <div
          className="p-4 mb-5"
          style={{ background: '#DC262608', border: '1px solid #DC262622', borderRadius: 3 }}>
          <p style={{ color: '#F87171', fontSize: '0.82rem', lineHeight: 1.6, margin: 0 }}>
            This will clear <strong>all selections</strong> and reset all teams to Available.
            This cannot be undone.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setShowResetModal(false)} className="flex-1 justify-center">
            CANCEL
          </Button>
          <Button variant="danger" icon={RotateCcw} onClick={handleReset} className="flex-1 justify-center">
            RESET
          </Button>
        </div>
      </Modal>
    </motion.div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <div className="mb-5 overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 3 }}>
      <div className="relative flex items-center gap-2 px-5 py-3 overflow-hidden" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="absolute top-0 left-0" style={{ width: 24, height: 2, background: '#DC2626' }} />
        <Icon size={12} style={{ color: '#DC2626' }} strokeWidth={1.5} />
        <span className="label-tag" style={{ color: 'var(--text-secondary)', fontSize: '0.6rem', textAlign: 'center', flex: 1 }}>{title}</span>
      </div>
      <div className="text-center" style={{ padding: '12px 0' }}>{children}</div>
    </div>
  );
}

function ToggleRow({ label, enabled, onToggle, disabled = false }) {
  return (
    <div className="flex items-center justify-between px-5 py-3.5"
      style={{ borderBottom: '1px solid var(--border-subtle)', opacity: disabled ? 0.4 : 1 }}>
      <span className="label-tag" style={{ fontSize: '0.65rem', color: enabled ? 'var(--text-primary)' : 'var(--text-dim)' }}>
        {label}
      </span>
      <div
        className={`toggle-track ${enabled && !disabled ? 'on' : 'off'}`}
        onClick={!disabled ? onToggle : undefined}
        role="switch" aria-checked={enabled}
        style={{ cursor: disabled ? 'not-allowed' : 'pointer', position: 'relative' }}
      >
        <motion.div
          className="toggle-thumb"
          animate={{ left: enabled && !disabled ? 21 : 3 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </div>
    </div>
  );
}

function SliderRow({ label, min, max, step, value, onChange, format }) {
  return (
    <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="label-tag" style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>{label}</span>
        <span className="font-display font-bold" style={{ fontSize: '0.82rem', color: '#DC2626' }}>
          {format ? format(value) : value}
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%' }}
      />
    </div>
  );
}
