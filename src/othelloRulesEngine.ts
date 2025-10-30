import type { BoardSpot, Player, Move, RulesEngineResult } from './types';

const DIRECTIONS = [
  [-1, -1], // NW
  [-1, 0],  // N
  [-1, 1],  // NE
  [0, -1],  // W
  [0, 1],   // E
  [1, -1],  // SW
  [1, 0],   // S
  [1, 1],   // SE
];

function getOpponent(player: Player): Player {
  return player === 'black' ? 'white' : 'black';
}

function isValidPosition(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

/**
 * Checks if a move in a specific direction would flip any pieces.
 * Returns the positions of pieces to flip, or empty array if invalid.
 */
function checkDirection(
  boardState: BoardSpot[][],
  row: number,
  col: number,
  dirRow: number,
  dirCol: number,
  player: Player
): Move[] {
  const opponent = getOpponent(player);
  const piecesToFlip: Move[] = [];
  let currentRow = row + dirRow;
  let currentCol = col + dirCol;

  // Must start with at least one opponent piece
  while (isValidPosition(currentRow, currentCol)) {
    const currentSpot = boardState[currentRow][currentCol];

    if (currentSpot === 'empty') {
      // Hit an empty space, no valid flip in this direction
      return [];
    }

    if (currentSpot === opponent) {
      // Found an opponent piece, add to potential flips
      piecesToFlip.push({ row: currentRow, col: currentCol });
      currentRow += dirRow;
      currentCol += dirCol;
    } else {
      // Found our own piece
      // Valid only if we found at least one opponent piece
      return piecesToFlip.length > 0 ? piecesToFlip : [];
    }
  }

  // Hit the edge without finding our piece
  return [];
}

/**
 * Checks if a specific move is valid for the given player.
 */
function isValidMove(
  boardState: BoardSpot[][],
  row: number,
  col: number,
  player: Player
): boolean {
  // Must be an empty square
  if (boardState[row][col] !== 'empty') {
    return false;
  }

  // Check if at least one direction would flip pieces
  for (const [dirRow, dirCol] of DIRECTIONS) {
    const flips = checkDirection(boardState, row, col, dirRow, dirCol, player);
    if (flips.length > 0) {
      return true;
    }
  }

  return false;
}

/**
 * Gets all pieces that would be flipped by placing a piece at (row, col).
 */
function getPiecesToFlip(
  boardState: BoardSpot[][],
  row: number,
  col: number,
  player: Player
): Move[] {
  const allPiecesToFlip: Move[] = [];

  for (const [dirRow, dirCol] of DIRECTIONS) {
    const flips = checkDirection(boardState, row, col, dirRow, dirCol, player);
    allPiecesToFlip.push(...flips);
  }

  return allPiecesToFlip;
}

/**
 * Calculates all possible moves for the given player.
 */
export function getPossibleMoves(
  boardState: BoardSpot[][],
  player: Player
): boolean[][] {
  const possibleMoves: boolean[][] = Array(8).fill(null).map(() => Array(8).fill(false));

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (isValidMove(boardState, row, col, player)) {
        possibleMoves[row][col] = true;
      }
    }
  }

  return possibleMoves;
}

export function applyMove(
  boardState: BoardSpot[][],
  currentPlayer: Player,
  move: Move
): RulesEngineResult {
  // Create a copy of the board
  const newBoardState = boardState.map(row => [...row]);

  // Place the piece
  newBoardState[move.row][move.col] = currentPlayer;

  // Get all pieces to flip
  const piecesToFlip = getPiecesToFlip(boardState, move.row, move.col, currentPlayer);

  // Flip the pieces
  for (const piece of piecesToFlip) {
    newBoardState[piece.row][piece.col] = currentPlayer;
  }

  // Switch to next player
  const newCurrentPlayer: Player = getOpponent(currentPlayer);

  // Calculate possible moves for the next player
  const possibleMoves = getPossibleMoves(newBoardState, newCurrentPlayer);

  // Calculate scores
  const blackScore = newBoardState.flat().filter(spot => spot === 'black').length;
  const whiteScore = newBoardState.flat().filter(spot => spot === 'white').length;

  return {
    newBoardState,
    newCurrentPlayer,
    possibleMoves,
    blackScore,
    whiteScore,
  };
}

export function getInitialBoard(): BoardSpot[][] {
  const board: BoardSpot[][] = Array(8).fill(null).map(() => Array(8).fill('empty'));

  board[3][3] = 'white';
  board[3][4] = 'black';
  board[4][3] = 'black';
  board[4][4] = 'white';

  return board;
}

export function getInitialPossibleMoves(): boolean[][] {
  return getPossibleMoves(getInitialBoard(), 'black');
}
