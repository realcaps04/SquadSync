import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, BanIcon, CheckCircle2, Plus, Trash2, X, Users } from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import Badge, { CLAN_COLORS } from '../components/Badge';

const CLANS = ['Nova', 'Eclipse', 'Phantom', 'Titan', 'Void', 'Specter', 'Apex', 'Nexus', 'Storm', 'Blaze', 'Cipher', 'Zenith'];
const CLAN_FILTER = ['All', ...CLANS];

export default function Players() {
  const { players, excludePlayer, addTeam, deleteTeam } = useTournament();

  const [search, setSearch]       = useState('');
  const [clanF, setClanF]         = useState('All');
  const [showModal, setShowModal] = useState(false);

  const filtered = useMemo(() => players.filter(p => {
    return (
      p.team.toLowerCase().includes(search.toLowerCase()) &&
      (clanF === 'All' || p.clan === clanF)
    );
  }), [players, search, clanF]);

  const available = players.filter(p => !p.selected && !p.excluded).length;
  const selected  = players.filter(p => p.selected).length;
  const excluded  = players.filter(p => p.excluded).length;

  return (
    <motion.div className="min-h-screen px-8 py-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

      {/* ── Add Team Modal ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showModal && (
          <AddTeamModal
            onClose={() => setShowModal(false)}
            onAdd={(team, clan) => { addTeam(team, clan); setShowModal(false); }}
          />
        )}
      </AnimatePresence>

      {/* ── Header row ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-5">
        {/* Quick stats */}
        <div className="flex items-center gap-3">
          {[
            { label: 'TOTAL',     value: players.length, color: 'var(--text-primary)' },
            { label: 'AVAILABLE', value: available,       color: 'var(--cyan)' },
            { label: 'SELECTED',  value: selected,        color: '#DC2626' },
            { label: 'EXCLUDED',  value: excluded,        color: '#8B5CF6' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-2 px-4 py-2"
              style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 3 }}>
              <span className="font-display font-black" style={{ fontSize: '1.1rem', color: s.color }}>{s.value}</span>
              <span className="label-tag" style={{ color: 'var(--text-dim)', fontSize: '0.5rem' }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Add Team button */}
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 font-display font-bold"
          style={{
            padding: '10px 20px',
            fontSize: '0.65rem',
            letterSpacing: '0.14em',
            color: '#fff',
            background: 'linear-gradient(135deg, #DC2626, #B91C1C)',
            border: '1px solid #DC2626',
            boxShadow: '0 0 16px #DC262633',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)',
          }}
          onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 28px #DC262666'; e.currentTarget.style.background = 'linear-gradient(135deg, #EF4444, #DC2626)'; }}
          onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 16px #DC262633'; e.currentTarget.style.background = 'linear-gradient(135deg, #DC2626, #B91C1C)'; }}
        >
          <Plus size={13} />
          ADD TEAM
        </button>
      </div>

      {/* ── Toolbar ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-4 px-4 py-3"
        style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 3 }}>

        <div className="relative flex-1 max-w-xs">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-dim)' }} />
          <input
            type="text"
            placeholder="Search teams..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 3,
              padding: '7px 10px 7px 28px',
              color: 'var(--text-primary)',
              fontSize: '0.8rem',
              outline: 'none',
            }}
            onFocus={e => e.target.style.borderColor = '#DC2626'}
            onBlur={e  => e.target.style.borderColor = 'var(--border-subtle)'}
          />
        </div>

        <SlidersHorizontal size={12} style={{ color: 'var(--text-dim)' }} />
        <FilterSelect label="Clan" value={clanF} options={CLAN_FILTER} onChange={setClanF} />

        <div className="ml-auto">
          <span className="label-tag" style={{ color: 'var(--text-dim)', fontSize: '0.52rem' }}>
            {filtered.length} / {players.length} TEAMS
          </span>
        </div>
      </div>

      {/* ── Table ───────────────────────────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 3, overflow: 'hidden' }}>
        <table className="squad-table">
          <thead>
            <tr>
              <th>#</th>
              <th>TEAM</th>
              <th>CLAN</th>
              <th>STATUS</th>
              <th>WHEEL</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {filtered.map((p, idx) => {
                const status = p.selected ? 'Selected' : p.excluded ? 'Excluded' : 'Available';
                const inWheel = !p.selected && !p.excluded;
                return (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <td className="font-display" style={{ fontSize: '0.62rem', color: 'var(--text-dim)' }}>
                      {String(idx + 1).padStart(3, '0')}
                    </td>
                    <td style={{ color: 'white', fontWeight: '600', fontSize: '0.88rem' }}>
                      {p.team}
                    </td>
                    <td><Badge type="clan" value={p.clan} /></td>
                    <td><Badge type="status" value={status} /></td>

                    {/* Wheel status indicator */}
                    <td>
                      <div className="flex items-center gap-1.5">
                        <motion.div
                          style={{
                            width: 6, height: 6, borderRadius: '50%',
                            background: inWheel ? '#22C55E' : 'var(--text-dim)',
                            boxShadow: inWheel ? '0 0 6px #22C55E' : 'none',
                          }}
                          animate={inWheel ? { opacity: [1, 0.4, 1] } : { opacity: 1 }}
                          transition={{ duration: 1.5, repeat: inWheel ? Infinity : 0 }}
                        />
                        <span className="font-display" style={{
                          fontSize: '0.5rem',
                          letterSpacing: '0.1em',
                          color: inWheel ? '#22C55E' : 'var(--text-dim)',
                        }}>
                          {inWheel ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td>
                      <div className="flex items-center gap-2">
                        {/* Exclude / Include */}
                        <button
                          onClick={() => excludePlayer(p.id)}
                          disabled={p.selected}
                          className="flex items-center gap-1 font-display font-semibold transition-all"
                          style={{
                            background: p.excluded ? '#22C55E0D' : '#DC26260D',
                            border:     p.excluded ? '1px solid #22C55E33' : '1px solid #DC262633',
                            color:      p.excluded ? '#22C55E'  : '#F87171',
                            fontSize: '0.5rem', padding: '4px 8px',
                            borderRadius: 2, cursor: p.selected ? 'not-allowed' : 'pointer',
                            letterSpacing: '0.1em', opacity: p.selected ? 0.4 : 1,
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {p.excluded
                            ? <><CheckCircle2 size={9} /> INCLUDE</>
                            : <><BanIcon size={9} /> EXCLUDE</>
                          }
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => deleteTeam(p.id)}
                          disabled={p.selected}
                          className="flex items-center gap-1 font-display font-semibold"
                          style={{
                            background: '#DC26260D',
                            border: '1px solid #DC262622',
                            color: '#6B2020',
                            fontSize: '0.5rem', padding: '4px 8px',
                            borderRadius: 2,
                            cursor: p.selected ? 'not-allowed' : 'pointer',
                            opacity: p.selected ? 0.35 : 1,
                            letterSpacing: '0.1em',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={e => { if (!p.selected) { e.currentTarget.style.color = '#F87171'; e.currentTarget.style.borderColor = '#DC262655'; }}}
                          onMouseLeave={e => { e.currentTarget.style.color = '#6B2020'; e.currentTarget.style.borderColor = '#DC262622'; }}
                        >
                          <Trash2 size={9} /> DELETE
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Users size={32} style={{ color: 'var(--text-dim)', opacity: 0.4 }} />
            <div className="font-display font-bold" style={{ color: 'var(--text-dim)', fontSize: '0.65rem', letterSpacing: '0.12em' }}>
              {players.length === 0 ? 'NO TEAMS REGISTERED YET' : 'NO TEAMS MATCH YOUR FILTERS'}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Add Team Modal ─────────────────────────────────────────────────────────────
function AddTeamModal({ onClose, onAdd }) {
  const { players } = useTournament();
  const [entries, setEntries] = useState(() => [{ id: Date.now(), team: '', clan: '' }]);
  const [error, setError] = useState('');
  const [showDuplicatePopup, setShowDuplicatePopup] = useState(null);

  const handleAddRow = () => {
    setEntries(prev => {
      const lastClan = prev.length > 0 ? prev[prev.length - 1].clan : '';
      return [...prev, { id: Date.now() + Math.random(), team: '', clan: lastClan }];
    });
  };

  const handleRemoveRow = (id) => {
    setEntries(prev => {
      if (prev.length === 1) return prev;
      return prev.filter(e => e.id !== id);
    });
  };

  const handleChangeRow = (id, field, value) => {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, [field]: value } : e));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const valid = [];
    for (let i = 0; i < entries.length; i++) {
      const t = entries[i].team.trim();
      const c = entries[i].clan.trim();
      if (!t && !c) continue; // Skip completely blank rows
      if (!t || !c) {
        setError(`Row #${i + 1} has incomplete fields. Both Team name and Clan name are required.`);
        return;
      }
      if (t.length < 2) {
        setError(`Team name "${t}" in row #${i + 1} is too short (min 2 chars).`);
        return;
      }
      if (c.length < 2) {
        setError(`Clan name "${c}" in row #${i + 1} is too short (min 2 chars).`);
        return;
      }
      // Ensure clan name is capitalized nicely
      const capitalizedClan = c.charAt(0).toUpperCase() + c.slice(1);
      valid.push({ team: t, clan: capitalizedClan });
    }

    if (valid.length === 0) {
      setError('Please fill in at least one team entry.');
      return;
    }

    // 1. Check for duplicates in form (internal entries)
    const formNamesSeen = new Set();
    const duplicatesInForm = [];
    
    // 2. Check for duplicates in database
    const existingNames = new Set(players.map(p => p.team.trim().toLowerCase()));
    const duplicatesInDb = [];

    valid.forEach(item => {
      const nameLower = item.team.trim().toLowerCase();
      
      // Form duplicates check
      if (formNamesSeen.has(nameLower)) {
        duplicatesInForm.push(item.team);
      } else {
        formNamesSeen.add(nameLower);
      }

      // Database duplicates check
      if (existingNames.has(nameLower)) {
        duplicatesInDb.push(item.team);
      }
    });

    const allDuplicates = Array.from(new Set([...duplicatesInForm, ...duplicatesInDb]));
    if (allDuplicates.length > 0) {
      setShowDuplicatePopup(allDuplicates);
      return;
    }

    onAdd(valid);
  };

  const handleKey = (e) => { if (e.key === 'Escape') onClose(); };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0"
        style={{ background: 'rgba(4,5,8,0.85)', backdropFilter: 'blur(8px)', zIndex: 998 }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        className="fixed inset-0 flex items-center justify-center"
        style={{ zIndex: 999 }}
        onKeyDown={handleKey}
      >
        <motion.div
          className="relative overflow-hidden"
          style={{
            width: 720,
            background: 'linear-gradient(160deg, #0E1019 0%, #07080E 100%)',
            border: '1px solid var(--border)',
            boxShadow: '0 0 60px rgba(220,38,38,0.15), inset 0 0 40px rgba(0,0,0,0.6)',
            clipPath: 'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
          }}
          initial={{ opacity: 0, scale: 0.9, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 12 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          onClick={e => e.stopPropagation()}
        >
          {/* Fine grid bg */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }} />

          {/* Top accent bar */}
          <div style={{ height: 2, background: 'linear-gradient(90deg, transparent, #DC2626, transparent)' }} />

          {/* Corner ornaments */}
          <div className="absolute top-0 left-0 w-4 h-4" style={{ borderTop: '2px solid #DC2626', borderLeft: '2px solid #DC2626' }} />
          <div className="absolute top-0 right-0 w-4 h-4" style={{ borderTop: '2px solid #DC2626', borderRight: '2px solid #DC2626' }} />
          <div className="absolute bottom-0 left-0 w-4 h-4" style={{ borderBottom: '2px solid #DC2626', borderLeft: '2px solid #DC2626' }} />
          <div className="absolute bottom-0 right-0 w-4 h-4" style={{ borderBottom: '2px solid #DC2626', borderRight: '2px solid #DC2626' }} />

          <div className="relative px-8 py-7" style={{ zIndex: 1 }}>

            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="font-display font-bold text-white" style={{ fontSize: '0.9rem', letterSpacing: '0.06em' }}>
                  ADD TEAMS
                </div>
                <div className="font-display mt-1" style={{ fontSize: '0.48rem', color: 'var(--text-dim)', letterSpacing: '0.16em' }}>
                  REGISTER MULTIPLE TEAMS WITH THEIR CORRESPONDING CLANS
                </div>
              </div>
              <button
                onClick={onClose}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)', padding: 4, transition: 'color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-dim)'}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, var(--border), transparent)', marginBottom: 20 }} />

            <form onSubmit={handleSubmit}>

              {/* Rows headers */}
              <div className="flex gap-3 mb-2 px-1">
                <span className="label-tag flex-1" style={{ color: 'var(--text-dim)', fontSize: '0.48rem' }}>TEAM NAME</span>
                <span className="label-tag" style={{ color: 'var(--text-dim)', fontSize: '0.48rem', width: 200 }}>CLAN NAME</span>
                <span style={{ width: 80 }} />
              </div>

              {/* Scrollable Rows Container */}
              <div style={{ maxHeight: 280, overflowY: 'auto', paddingRight: 4 }} className="custom-scroll mb-4">
                <AnimatePresence initial={false}>
                  {entries.map((entry, idx) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, height: 0, y: -10 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: 10 }}
                      transition={{ duration: 0.15 }}
                      className="flex items-center gap-3 mb-2.5 overflow-hidden"
                    >
                      {/* Team input */}
                      <input
                        type="text"
                        placeholder="e.g. Alpha Esports"
                        value={entry.team}
                        onChange={e => handleChangeRow(entry.id, 'team', e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }}
                        style={{
                          flex: 1,
                          background: '#07080E',
                          border: '1px solid var(--border)',
                          borderRadius: 2,
                          padding: '9px 12px',
                          color: 'var(--text-primary)',
                          fontSize: '0.8rem',
                          outline: 'none',
                          transition: 'border-color 0.15s',
                        }}
                        onFocus={e => e.target.style.borderColor = '#DC2626'}
                        onBlur={e  => e.target.style.borderColor = 'var(--border)'}
                      />

                      {/* Clan input */}
                      <input
                        type="text"
                        placeholder="e.g. Eclipse"
                        value={entry.clan}
                        onChange={e => handleChangeRow(entry.id, 'clan', e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }}
                        style={{
                          width: 200,
                          background: '#07080E',
                          border: '1px solid var(--border)',
                          borderRadius: 2,
                          padding: '9px 12px',
                          color: 'var(--text-primary)',
                          fontSize: '0.8rem',
                          outline: 'none',
                          transition: 'border-color 0.15s',
                        }}
                        onFocus={e => e.target.style.borderColor = '#DC2626'}
                        onBlur={e  => e.target.style.borderColor = 'var(--border)'}
                      />

                      {/* Row actions */}
                      <div className="flex gap-2">
                        {/* Add row button */}
                        <button
                          type="button"
                          onClick={handleAddRow}
                          style={{
                            width: 36,
                            height: 36,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'rgba(220,38,38,0.06)',
                            border: '1px solid rgba(220,38,38,0.2)',
                            borderRadius: 2,
                            color: '#fff',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.15)'; e.currentTarget.style.borderColor = '#DC2626'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.06)'; e.currentTarget.style.borderColor = 'rgba(220,38,38,0.2)'; }}
                        >
                          <Plus size={13} />
                        </button>

                        {/* Remove row button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(entry.id)}
                          disabled={entries.length === 1}
                          style={{
                            width: 36,
                            height: 36,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'rgba(220,38,38,0.06)',
                            border: '1px solid rgba(220,38,38,0.2)',
                            borderRadius: 2,
                            color: entries.length === 1 ? 'var(--text-dim)' : '#F87171',
                            cursor: entries.length === 1 ? 'not-allowed' : 'pointer',
                            opacity: entries.length === 1 ? 0.3 : 1,
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={e => { if (entries.length > 1) { e.currentTarget.style.background = 'rgba(220,38,38,0.15)'; e.currentTarget.style.borderColor = '#DC2626'; }}}
                          onMouseLeave={e => { if (entries.length > 1) { e.currentTarget.style.background = 'rgba(220,38,38,0.06)'; e.currentTarget.style.borderColor = 'rgba(220,38,38,0.2)'; }}}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Error display */}
              {error && (
                <div className="font-display mb-4 text-center" style={{ fontSize: '0.52rem', color: '#F87171', letterSpacing: '0.08em' }}>
                  ⚠ {error}
                </div>
              )}

              {/* Divider */}
              <div style={{ height: 1, background: 'var(--border-subtle)', marginBottom: 20 }} />

              {/* Submit / actions */}
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 font-display font-bold"
                  style={{
                    padding: '12px 20px',
                    fontSize: '0.65rem',
                    letterSpacing: '0.14em',
                    color: '#fff',
                    background: 'linear-gradient(135deg, #DC2626, #B91C1C)',
                    border: '1px solid #DC2626',
                    boxShadow: '0 0 16px rgba(220,38,38,0.25)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    clipPath: 'polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'linear-gradient(135deg, #EF4444, #DC2626)'; e.currentTarget.style.boxShadow = '0 0 28px rgba(220,38,38,0.45)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'linear-gradient(135deg, #DC2626, #B91C1C)'; e.currentTarget.style.boxShadow = '0 0 16px rgba(220,38,38,0.25)'; }}
                >
                  <Plus size={13} />
                  ADD TO WHEEL
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="font-display font-semibold"
                  style={{
                    padding: '12px 18px',
                    fontSize: '0.62rem',
                    letterSpacing: '0.1em',
                    color: 'var(--text-dim)',
                    background: 'transparent',
                    border: '1px solid var(--border)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    clipPath: 'polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-dim)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  CANCEL
                </button>
              </div>

            </form>
          </div>
        </motion.div>
      </motion.div>

      {/* Duplicate warning popup */}
      <AnimatePresence>
        {showDuplicatePopup && (
          <div className="fixed inset-0 flex items-center justify-center" style={{ zIndex: 1000 }}>
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0"
              style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDuplicatePopup(null)}
            />
            {/* Card Content */}
            <motion.div
              className="p-6 relative overflow-hidden"
              style={{
                width: 440,
                background: 'linear-gradient(160deg, #1A0A0A 0%, #0F0505 100%)',
                border: '1px solid #DC2626',
                boxShadow: '0 0 50px rgba(220,38,38,0.3)',
                clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
                zIndex: 1001,
              }}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="font-display font-black text-center text-red-500 mb-3" style={{ fontSize: '1rem', letterSpacing: '0.08em' }}>
                ⚠ DUPLICATE TEAMS DETECTED
              </div>
              <div style={{ height: 1, background: '#DC262633', marginBottom: 16 }} />
              <p className="font-display text-center text-gray-400 mb-4" style={{ fontSize: '0.65rem', lineHeight: 1.5, letterSpacing: '0.05em' }}>
                THE FOLLOWING TEAMS ARE ALREADY REGISTERED:
              </p>
              <div className="flex flex-col gap-2 max-h-40 overflow-y-auto mb-5 px-2">
                {showDuplicatePopup.map((name, idx) => (
                  <div key={idx} className="font-display font-semibold text-center text-white py-1.5" style={{ fontSize: '0.72rem', background: '#DC262612', border: '1px solid #DC262633', borderRadius: 2 }}>
                    {name.toUpperCase()}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowDuplicatePopup(null)}
                className="w-full py-2.5 font-display font-bold"
                style={{
                  fontSize: '0.62rem',
                  letterSpacing: '0.12em',
                  color: '#fff',
                  background: '#DC2626',
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: 2,
                  boxShadow: '0 0 12px rgba(220,38,38,0.3)',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#EF4444'}
                onMouseLeave={e => e.currentTarget.style.background = '#DC2626'}
              >
                DISMISS AND CORRECT
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function FilterSelect({ label, value, options, onChange }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 3,
        padding: '6px 10px',
        color: value !== 'All' ? 'var(--text-primary)' : 'var(--text-dim)',
        fontSize: '0.72rem', outline: 'none', cursor: 'pointer',
        fontFamily: "'Orbitron', monospace", letterSpacing: '0.08em',
      }}
    >
      {options.map(o => (
        <option key={o} value={o} style={{ background: '#07080E' }}>
          {o === 'All' ? 'ALL CLANS' : o}
        </option>
      ))}
    </select>
  );
}
