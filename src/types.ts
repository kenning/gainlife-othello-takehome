export type BoardSpot = 'black' | 'white' | 'empty';

export type Player = 'black' | 'white';

export type GameMode = '2-player' | 'vs-llm';

export type Winner = 'black' | 'white' | 'tie';

export interface Move {
  row: number;
  col: number;
}

export interface GameState {
  boardState: BoardSpot[][];
  possibleMoves: boolean[][];
  currentPlayer: Player;
  gameMode: GameMode;
  selectedLlmModel: string;
  gameIsFinished: boolean;
  gameIsFinishedWinner: Winner | null;
  blackScore: number;
  whiteScore: number;
  loadingLlmResponse: boolean;
  llmError: string | null;
  llmApiKey: string;
}

export interface RulesEngineResult {
  newBoardState: BoardSpot[][];
  newCurrentPlayer: Player;
  possibleMoves: boolean[][];
  blackScore: number;
  whiteScore: number;
}
