// SquadSync — Tournament metadata and default configuration

export const TOURNAMENT = {
  name: 'NIGHTFALL CHAMPIONSHIP',
  subtitle: 'PLAYER DRAFT',
  season: 'SEASON IV',
  totalRounds: 8,
  totalPlayers: 128,
  totalTeams: 32,
  totalClans: 12,
};

export const DEFAULT_RULES = {
  teamProtection: true,    // Prevent consecutive selections from same team
  clanProtection: true,    // Prevent repeated clan when possible
  playerProtection: true,  // Remove already selected players
  teamBalancing: true,     // Maintain fair team distribution
  manualExclusions: true,  // Respect manually excluded players
  autoRespin: true,        // Automatically retry invalid selections
};

export const SPIN_CONFIG = {
  duration: 4000,          // ms
  minSpins: 5,             // minimum full rotations
  maxSpins: 10,            // maximum full rotations
  animationIntensity: 1.0, // 0.5 – 1.5
  winnerReveal: true,
  soundEffects: false,
};
