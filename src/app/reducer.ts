import { createInitialGame, applyMove } from "../game/engine";
import { isGameOver } from "../game/gameOver";
import type { Direction, GameConfig, GameState } from "../game/types";

export type GameAction =
  | { type: "swipe"; direction: Direction }
  | { type: "restart" }
  | { type: "continue_after_win" };

export function createGameReducer(config: GameConfig) {
  return function gameReducer(
    state: GameState,
    action: GameAction,
  ): GameState {
    switch (action.type) {
      case "swipe":
        return applyMove(state, action.direction, config);
      case "restart":
        return createInitialGame(config, state.bestScore, state.bestRank);
      case "continue_after_win":
        return {
          ...state,
          status: isGameOver(state.tiles, state.boardSize) ? "lost" : "playing",
          hasWon: true,
        };
    }
  };
}
