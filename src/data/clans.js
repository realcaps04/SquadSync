// SquadSync — Clan definitions
// Each clan has a unique color used on the spin wheel

export const CLANS = [
  { id: 'nova',    name: 'Nova',    color: '#7C3AED', glow: '#7C3AED44' },
  { id: 'eclipse', name: 'Eclipse', color: '#2563EB', glow: '#2563EB44' },
  { id: 'phantom', name: 'Phantom', color: '#22D3EE', glow: '#22D3EE44' },
  { id: 'titan',   name: 'Titan',   color: '#F59E0B', glow: '#F59E0B44' },
  { id: 'void',    name: 'Void',    color: '#EF4444', glow: '#EF444444' },
  { id: 'specter', name: 'Specter', color: '#22C55E', glow: '#22C55E44' },
  { id: 'apex',    name: 'Apex',    color: '#EC4899', glow: '#EC489944' },
  { id: 'nexus',   name: 'Nexus',   color: '#8B5CF6', glow: '#8B5CF644' },
  { id: 'storm',   name: 'Storm',   color: '#06B6D4', glow: '#06B6D444' },
  { id: 'blaze',   name: 'Blaze',   color: '#F97316', glow: '#F9731644' },
  { id: 'cipher',  name: 'Cipher',  color: '#A855F7', glow: '#A855F744' },
  { id: 'zenith',  name: 'Zenith',  color: '#14B8A6', glow: '#14B8A644' },
];

export const getClanById = (id) => CLANS.find(c => c.id === id);
export const getClanByName = (name) => CLANS.find(c => c.name === name);
