export enum GamePhase {
  SETUP = 'SETUP',
  BIDDING = 'BIDDING',
  RESULTS = 'RESULTS',
  GAME_OVER = 'GAME_OVER'
}

export interface Player {
  id: string;
  name: string;
  scores: number[]; // Cumulative score at end of each round
  history: RoundResult[]; // Detailed history per round
}

export interface RoundResult {
  roundNumber: number;
  bid: number;
  tricks: number;
  points: number;
}

export interface GameState {
  players: Player[];
  currentRound: number;
  totalRounds: number;
  phase: GamePhase;
  dealerIndex: number;
  roundBids: Record<string, number>; // playerId -> bid
  roundTricks: Record<string, number>; // playerId -> tricks taken
  startTime: number;
}

export interface AnalyticsData {
  round: number;
  [playerName: string]: number; // Dynamic keys for Recharts
}