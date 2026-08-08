import React from 'react';
import { NavLink } from 'react-router-dom';
import { Users, Disc3, Settings, Trophy } from 'lucide-react';
import { useTournament } from '../context/TournamentContext';

const NAV_ITEMS = [
  { to: '/players', label: 'Teams', icon: Users },
  { to: '/spin', label: 'Spin Wheel', icon: Disc3 },
  { to: '/results', label: 'Groups', icon: Trophy },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Navbar() {
  const { currentRound, selectionCount, availablePlayers } = useTournament();

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: 'rgba(4,5,8,0.96)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid #1C1E2C',
      }}
    >
      {/* Top red accent line */}
      <div style={{ height: 2, background: 'linear-gradient(90deg, transparent, #DC2626 30%, #DC2626 70%, transparent)' }} />

      <div className="relative flex items-center justify-between px-8" style={{ height: 58 }}>
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-3 no-underline group">
          <div style={{ position: 'relative', width: 34, height: 34 }}>
            <svg viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="5" y="5" width="24" height="24" rx="1" stroke="#DC2626" strokeWidth="1.5" transform="rotate(45 17 17)" fill="none" />
              <rect x="10" y="10" width="14" height="14" rx="1" stroke="#DC262688" strokeWidth="1" />
              <circle cx="17" cy="17" r="2.5" fill="#DC2626" />
              <line x1="17" y1="3" x2="17" y2="11" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="17" y1="23" x2="17" y2="31" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="3" y1="17" x2="11" y2="17" stroke="#DC262688" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="23" y1="17" x2="31" y2="17" stroke="#DC262688" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <div className="flex items-baseline">
            <span className="font-display font-black text-white" style={{ fontSize: '1rem', letterSpacing: '0.22em' }}>SQUAD</span>
            <span className="font-display font-black" style={{ fontSize: '1rem', letterSpacing: '0.22em', color: '#DC2626', textShadow: '0 0 10px #DC262666' }}>SYNC</span>
          </div>
        </NavLink>
        {/* Nav */}
        <div className="absolute left-1/2 transform -translate-x-1/2">
          <nav className="flex items-center gap-4">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 px-5 py-3.5 relative no-underline transition-all duration-200 ${
                    isActive ? 'text-white' : 'text-slate-600 hover:text-slate-400'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-1.5">
                      <Icon size={12} strokeWidth={isActive ? 2 : 1.5} style={{ color: isActive ? '#DC2626' : undefined }} />
                      <span className="font-display" style={{ fontSize: '0.6rem', letterSpacing: '0.16em', fontWeight: isActive ? 700 : 500, color: isActive ? '#F1F1F3' : undefined }}>
                        {label.toUpperCase()}
                      </span>
                    </div>
                    {isActive && <div className="nav-active-line absolute bottom-0 left-3 right-3" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}

function MiniStat({ label, value, color }) {
  return (
    <div className="text-center">
      <div className="font-display font-black" style={{ fontSize: '0.72rem', color, lineHeight: 1 }}>{value}</div>
      <div className="label-tag" style={{ fontSize: '0.46rem', color: 'var(--text-dim)', marginTop: 1 }}>{label}</div>
    </div>
  );
}
