import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { PLAYERS } from '../data/players';
import { DEFAULT_RULES, SPIN_CONFIG, TOURNAMENT } from '../data/tournament';

// ─── Initial State ────────────────────────────────────────────────────────────
const initialState = {
  players: [...PLAYERS],
  selectedPlayers: [],
  excludedPlayers: [],
  currentRound: 1,
  selectionCount: 0,
  selectionHistory: [],
  lastSelectedPlayer: null,
  lastSelectedTeam: null,
  lastSelectedClan: null,
  isSpinning: false,
  // spinState: 'ready' | 'spinning' | 'calculating' | 'validating' | 'complete'
  spinState: 'ready',
  pendingWinner: null,
  rules: { ...DEFAULT_RULES },
  spinConfig: { ...SPIN_CONFIG },
  tournament: { ...TOURNAMENT },
  numGroups: 4,
  teamsPerGroup: 8,
};

// ─── Reducer ──────────────────────────────────────────────────────────────────
function tournamentReducer(state, action) {
  switch (action.type) {
    case 'SPIN_START':
      return { ...state, isSpinning: true, spinState: 'spinning', pendingWinner: null };

    case 'SPIN_CALCULATING':
      return { ...state, spinState: 'calculating' };

    case 'SPIN_VALIDATING':
      return { ...state, spinState: 'validating' };

    case 'SPIN_COMPLETE': {
      return {
        ...state,
        spinState: 'complete',
        isSpinning: false,
        pendingWinner: action.payload.winner,
      };
    }

    case 'CONFIRM_SELECTION': {
      const winner = state.pendingWinner;
      if (!winner) return state;

      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: true,
      });

      const newCount = state.selectionCount + 1;
      const historyEntry = {
        id: newCount,
        player: winner.name,
        team: winner.team,
        clan: winner.clan,
        rank: winner.rank,
        round: state.currentRound,
        time: timeStr,
        result: 'Selected',
        playerId: winner.id,
      };

      return {
        ...state,
        spinState: 'ready',
        pendingWinner: null,
        selectionCount: newCount,
        players: state.players.map(p =>
          p.id === winner.id ? { ...p, selected: true } : p
        ),
        selectedPlayers: [...state.selectedPlayers, winner],
        lastSelectedPlayer: winner,
        lastSelectedTeam: winner.team,
        lastSelectedClan: winner.clan,
        selectionHistory: [historyEntry, ...state.selectionHistory],
      };
    }

    case 'RESPIN':
      return { ...state, spinState: 'ready', pendingWinner: null, isSpinning: false };

    case 'TOGGLE_RULE':
      return {
        ...state,
        rules: { ...state.rules, [action.payload.rule]: !state.rules[action.payload.rule] },
      };

    case 'EXCLUDE_PLAYER':
      return {
        ...state,
        players: state.players.map(p =>
          p.id === action.payload.id ? { ...p, excluded: !p.excluded } : p
        ),
        excludedPlayers: state.players.find(p => p.id === action.payload.id)?.excluded
          ? state.excludedPlayers.filter(id => id !== action.payload.id)
          : [...state.excludedPlayers, action.payload.id],
      };

    case 'INCREMENT_ROUND':
      return { ...state, currentRound: state.currentRound + 1 };

    case 'UPDATE_SPIN_CONFIG':
      return { ...state, spinConfig: { ...state.spinConfig, ...action.payload } };

    case 'ADD_TEAM': {
      const newTeam = action.payload;
      return { ...state, players: [...state.players, newTeam] };
    }

    case 'ADD_TEAMS': {
      return { ...state, players: [...state.players, ...action.payload] };
    }

    case 'DELETE_TEAM': {
      return { ...state, players: state.players.filter(p => p.id !== action.payload.id) };
    }

    case 'SHUFFLE_TEAMS': {
      const unselected = state.players.filter(p => !p.selected && !p.excluded);
      const selectedOrExcluded = state.players.filter(p => p.selected || p.excluded);
      const shuffled = [...unselected];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return {
        ...state,
        players: [...shuffled, ...selectedOrExcluded]
      };
    }

    case 'RESET_TOURNAMENT':
      return {
        ...initialState,
        players: PLAYERS.map(p => ({ ...p, selected: false, excluded: false })),
      };

    case 'UPDATE_GROUP_CONFIG': {
      return {
        ...state,
        numGroups: action.payload.numGroups,
        teamsPerGroup: action.payload.teamsPerGroup,
      };
    }

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
const TournamentContext = createContext(null);

export function TournamentProvider({ children }) {
  const [state, dispatch] = useReducer(tournamentReducer, initialState);

  // Prevent page refresh when trying to reload
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = ''; // Required for modern browsers (Chrome, Firefox, Safari, Edge)
      return ''; // Legacy support
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // ── Mock Selection Engine ──────────────────────────────────────────────────
  // Future: replace with API call to real selection engine
  // const winner = await selectionEngine.selectValidPlayer(state);
  const simulateSelection = useCallback((players, rules, lastTeam, lastClan) => {
    const available = players.filter(p => !p.selected && !p.excluded);
    if (available.length === 0) return null;

    // Frontend demo: random pick from available pool
    // Future engine will enforce: team protection, clan protection, balancing, etc.
    let candidates = [...available];

    // Basic frontend rule hints (soft filters — full logic in future engine)
    if (rules.teamProtection && lastTeam && candidates.length > 1) {
      const filtered = candidates.filter(p => p.team !== lastTeam);
      if (filtered.length > 0) candidates = filtered;
    }
    if (rules.clanProtection && lastClan && candidates.length > 1) {
      const filtered = candidates.filter(p => p.clan !== lastClan);
      if (filtered.length > 0) candidates = filtered;
    }

    return candidates[Math.floor(Math.random() * candidates.length)];
  }, []);

  const startSpin = useCallback(async () => {
    if (state.isSpinning || state.spinState === 'complete') return;

    dispatch({ type: 'SPIN_START' });

    // Phase 1: Spinning animation (handled by SpinWheel component)
    await new Promise(r => setTimeout(r, state.spinConfig.duration - 1000));

    dispatch({ type: 'SPIN_CALCULATING' });
    await new Promise(r => setTimeout(r, 400));

    dispatch({ type: 'SPIN_VALIDATING' });
    await new Promise(r => setTimeout(r, 300));

    const winner = simulateSelection(
      state.players,
      state.rules,
      state.lastSelectedTeam,
      state.lastSelectedClan
    );

    dispatch({ type: 'SPIN_COMPLETE', payload: { winner } });
  }, [state, simulateSelection]);

  const confirmSelection = useCallback(() => {
    dispatch({ type: 'CONFIRM_SELECTION' });
  }, []);

  const respin = useCallback(() => {
    dispatch({ type: 'RESPIN' });
  }, []);

  const toggleRule = useCallback((rule) => {
    dispatch({ type: 'TOGGLE_RULE', payload: { rule } });
  }, []);

  const excludePlayer = useCallback((id) => {
    dispatch({ type: 'EXCLUDE_PLAYER', payload: { id } });
  }, []);

  const resetTournament = useCallback(() => {
    dispatch({ type: 'RESET_TOURNAMENT' });
  }, []);

  const updateSpinConfig = useCallback((config) => {
    dispatch({ type: 'UPDATE_SPIN_CONFIG', payload: config });
  }, []);

  const addTeam = useCallback((team, clan) => {
    const id = Date.now();
    if (Array.isArray(team)) {
      const newTeams = team.map((t, idx) => ({
        id: id + idx,
        team: typeof t === 'string' ? t : t.team,
        clan: typeof t === 'string' ? clan : t.clan,
        selected: false,
        excluded: false,
        name: typeof t === 'string' ? t : t.team,
      }));
      dispatch({ type: 'ADD_TEAMS', payload: newTeams });
    } else {
      dispatch({
        type: 'ADD_TEAM',
        payload: { id, team, clan, selected: false, excluded: false, name: team },
      });
    }
  }, []);

  const deleteTeam = useCallback((id) => {
    dispatch({ type: 'DELETE_TEAM', payload: { id } });
  }, []);

  const shuffleTeams = useCallback(() => {
    dispatch({ type: 'SHUFFLE_TEAMS' });
  }, []);

  const updateGroupConfig = useCallback((numGroups, teamsPerGroup) => {
    dispatch({ type: 'UPDATE_GROUP_CONFIG', payload: { numGroups, teamsPerGroup } });
  }, []);

  // Derived values
  const availablePlayers = state.players.filter(p => !p.selected && !p.excluded);
  const totalPlayers = state.players.length;

  const value = {
    ...state,
    availablePlayers,
    totalPlayers,
    startSpin,
    confirmSelection,
    respin,
    toggleRule,
    excludePlayer,
    resetTournament,
    updateSpinConfig,
    addTeam,
    deleteTeam,
    shuffleTeams,
    updateGroupConfig,
  };

  return (
    <TournamentContext.Provider value={value}>
      {children}
    </TournamentContext.Provider>
  );
}

export function useTournament() {
  const ctx = useContext(TournamentContext);
  if (!ctx) throw new Error('useTournament must be used within TournamentProvider');
  return ctx;
}
