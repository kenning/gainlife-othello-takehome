import { createSlice, type PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { type GameState, type Move, type Winner, type GameMode } from '../types';
import { applyMove, getInitialBoard, getInitialPossibleMoves } from '../othelloRulesEngine';
import { getLLMMove } from '../llmService';

const initialState: GameState = {
  boardState: getInitialBoard(),
  possibleMoves: getInitialPossibleMoves(),
  currentPlayer: 'black',
  gameMode: '2-player',
  selectedLlmModel: 'openai/gpt-4o',
  gameIsFinished: false,
  gameIsFinishedWinner: null,
  blackScore: 2,
  whiteScore: 2,
  loadingLlmResponse: false,
  llmError: null,
  llmApiKey: '',
};

export const playLLMMove = createAsyncThunk(
  'game/playLLMMove',
  async (_, { getState }) => {
    const state = getState() as { game: GameState };
    const { boardState, currentPlayer, llmApiKey, selectedLlmModel, possibleMoves } = state.game;

    const move = await getLLMMove(boardState, currentPlayer, llmApiKey, selectedLlmModel, possibleMoves);

    if (!possibleMoves[move.row][move.col]) {
      throw new Error('LLM returned an invalid move');
    }

    return move;
  }
);

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    startGame: (state) => {
      state.boardState = getInitialBoard();
      state.possibleMoves = getInitialPossibleMoves();
      state.currentPlayer = 'black';
      state.gameIsFinished = false;
      state.gameIsFinishedWinner = null;
      state.blackScore = 2;
      state.whiteScore = 2;
      state.llmError = null;
    },
    play: (state, action: PayloadAction<Move>) => {
      const result = applyMove(state.boardState, state.currentPlayer, action.payload);
      state.boardState = result.newBoardState;
      state.currentPlayer = result.newCurrentPlayer;
      state.possibleMoves = result.possibleMoves;
      state.blackScore = result.blackScore;
      state.whiteScore = result.whiteScore;
      state.llmError = null;

      const hasValidMoves = result.possibleMoves.some(row => row.some(cell => cell));
      if (!hasValidMoves) {
        state.gameIsFinished = true;
        if (state.blackScore > state.whiteScore) {
          state.gameIsFinishedWinner = 'black';
        } else if (state.whiteScore > state.blackScore) {
          state.gameIsFinishedWinner = 'white';
        } else {
          state.gameIsFinishedWinner = 'tie';
        }
      }
    },
    setLoadingLlm: (state, action: PayloadAction<boolean>) => {
      state.loadingLlmResponse = action.payload;
    },
    gameFinish: (state, action: PayloadAction<Winner>) => {
      state.gameIsFinished = true;
      state.gameIsFinishedWinner = action.payload;
    },
    setLlmApiKey: (state, action: PayloadAction<string>) => {
      state.llmApiKey = action.payload;
    },
    setGameMode: (state, action: PayloadAction<GameMode>) => {
      state.gameMode = action.payload;
    },
    setLlmError: (state, action: PayloadAction<string | null>) => {
      state.llmError = action.payload;
    },
    setLlmModel: (state, action: PayloadAction<string>) => {
      state.selectedLlmModel = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(playLLMMove.pending, (state) => {
        state.loadingLlmResponse = true;
        state.llmError = null;
      })
      .addCase(playLLMMove.fulfilled, (state, action) => {
        state.loadingLlmResponse = false;
        const result = applyMove(state.boardState, state.currentPlayer, action.payload);
        state.boardState = result.newBoardState;
        state.currentPlayer = result.newCurrentPlayer;
        state.possibleMoves = result.possibleMoves;
        state.blackScore = result.blackScore;
        state.whiteScore = result.whiteScore;

        const hasValidMoves = result.possibleMoves.some(row => row.some(cell => cell));
        if (!hasValidMoves) {
          state.gameIsFinished = true;
          if (state.blackScore > state.whiteScore) {
            state.gameIsFinishedWinner = 'black';
          } else if (state.whiteScore > state.blackScore) {
            state.gameIsFinishedWinner = 'white';
          } else {
            state.gameIsFinishedWinner = 'tie';
          }
        }
      })
      .addCase(playLLMMove.rejected, (state, action) => {
        state.loadingLlmResponse = false;
        state.llmError = action.error.message || 'Unknown error occurred';
      });
  },
});

export const { startGame, play, setLoadingLlm, gameFinish, setLlmApiKey, setGameMode, setLlmError, setLlmModel } =
  gameSlice.actions;

export default gameSlice.reducer;
