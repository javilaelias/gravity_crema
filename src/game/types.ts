export type Direction = "up" | "down" | "left" | "right";

export type GameStatus = "playing" | "won" | "lost";

export interface Tile {
  id: string;
  rank: number;
  row: number;
  col: number;
  createdAtMove: number;
}

export interface TileLevel {
  rank: number;
  value: number;
  key: string;
  label: string;
  shortLabel: string;
  color: string;
  textColor: string;
  icon: string;
  milestone?: boolean;
}

export interface GameConfig {
  id: string;
  boardSize: number;
  winRank: number;
  spawnWeights: Array<{ rank: number; weight: number }>;
  tileLevels: TileLevel[];
  theme: {
    name: string;
    background: string;
    board: string;
    accent: string;
  };
}

export interface GameState {
  status: GameStatus;
  seed: string;
  moveIndex: number;
  boardSize: number;
  tiles: Tile[];
  score: number;
  bestScore: number;
  bestRank: number;
  hasWon: boolean;
  reviveUsed: boolean;
  nextTileId: number;
  lastMove?: Direction;
}

export interface MoveResult {
  changed: boolean;
  tiles: Tile[];
  scoreDelta: number;
  mergeCount: number;
  nextTileId: number;
}
