// SquadSync — Team definitions
// 32 teams across 12 clans (2–3 teams per clan)

export const TEAMS = [
  // Nova (3 teams)
  { id: 'vortex-alpha',   name: 'Vortex Alpha',   clan: 'Nova' },
  { id: 'vortex-beta',    name: 'Vortex Beta',    clan: 'Nova' },
  { id: 'vortex-gamma',   name: 'Vortex Gamma',   clan: 'Nova' },

  // Eclipse (3 teams)
  { id: 'titans-alpha',   name: 'Titans Alpha',   clan: 'Eclipse' },
  { id: 'titans-beta',    name: 'Titans Beta',    clan: 'Eclipse' },
  { id: 'titans-gamma',   name: 'Titans Gamma',   clan: 'Eclipse' },

  // Phantom (3 teams)
  { id: 'wraith-alpha',   name: 'Wraith Alpha',   clan: 'Phantom' },
  { id: 'wraith-beta',    name: 'Wraith Beta',    clan: 'Phantom' },
  { id: 'wraith-gamma',   name: 'Wraith Gamma',   clan: 'Phantom' },

  // Titan (3 teams)
  { id: 'colossus-alpha', name: 'Colossus Alpha', clan: 'Titan' },
  { id: 'colossus-beta',  name: 'Colossus Beta',  clan: 'Titan' },
  { id: 'colossus-gamma', name: 'Colossus Gamma', clan: 'Titan' },

  // Void (2 teams)
  { id: 'abyss-prime',    name: 'Abyss Prime',    clan: 'Void' },
  { id: 'abyss-shadow',   name: 'Abyss Shadow',   clan: 'Void' },

  // Specter (3 teams)
  { id: 'ghost-alpha',    name: 'Ghost Alpha',    clan: 'Specter' },
  { id: 'ghost-beta',     name: 'Ghost Beta',     clan: 'Specter' },
  { id: 'ghost-gamma',    name: 'Ghost Gamma',    clan: 'Specter' },

  // Apex (3 teams)
  { id: 'summit-alpha',   name: 'Summit Alpha',   clan: 'Apex' },
  { id: 'summit-beta',    name: 'Summit Beta',    clan: 'Apex' },
  { id: 'summit-omega',   name: 'Summit Omega',   clan: 'Apex' },

  // Nexus (2 teams)
  { id: 'node-prime',     name: 'Node Prime',     clan: 'Nexus' },
  { id: 'node-core',      name: 'Node Core',      clan: 'Nexus' },

  // Storm (3 teams)
  { id: 'thunder-alpha',  name: 'Thunder Alpha',  clan: 'Storm' },
  { id: 'thunder-beta',   name: 'Thunder Beta',   clan: 'Storm' },
  { id: 'thunder-sigma',  name: 'Thunder Sigma',  clan: 'Storm' },

  // Blaze (3 teams)
  { id: 'inferno-alpha',  name: 'Inferno Alpha',  clan: 'Blaze' },
  { id: 'inferno-beta',   name: 'Inferno Beta',   clan: 'Blaze' },
  { id: 'inferno-omega',  name: 'Inferno Omega',  clan: 'Blaze' },

  // Cipher (2 teams)
  { id: 'binary-one',     name: 'Binary One',     clan: 'Cipher' },
  { id: 'binary-zero',    name: 'Binary Zero',    clan: 'Cipher' },

  // Zenith (2 teams)
  { id: 'apex-zenith',    name: 'Apex Zenith',    clan: 'Zenith' },
  { id: 'peak-zenith',    name: 'Peak Zenith',    clan: 'Zenith' },
];

export const getTeamsByClam = (clanName) => TEAMS.filter(t => t.clan === clanName);
