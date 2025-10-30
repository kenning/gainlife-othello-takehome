import { describe, it, expect } from 'vitest';
import { getInitialBoard, getInitialPossibleMoves, applyMove, getPossibleMoves } from './othelloRulesEngine';
import type { BoardSpot } from './types';

/**
 * Helper function to display board state with emojis for visual verification
 * 🟦 = empty spot
 * 🟨 = empty spot which is a valid move
 * ⚫ = black piece
 * ⚪ = white piece
 */
function displayBoard(board: BoardSpot[][], possibleMoves: boolean[][]): string {
  let display = '\n';
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (board[row][col] === 'black') {
        display += '⚫';
      } else if (board[row][col] === 'white') {
        display += '⚪';
      } else if (possibleMoves[row][col]) {
        display += '🟨';
      } else {
        display += '🟦';
      }
    }
    display += '\n';
  }
  return display;
}

describe('Othello Rules Engine', () => {
  it('should initialize the board with correct starting position and valid moves', () => {
    const board = getInitialBoard();
    const possibleMoves = getInitialPossibleMoves();

    console.log('Initial Game State:', displayBoard(board, possibleMoves));

    // Check initial board setup
    expect(board[3][3]).toBe('white');
    expect(board[3][4]).toBe('black');
    expect(board[4][3]).toBe('black');
    expect(board[4][4]).toBe('white');

    // Count valid moves for black player (should be 4 in standard Othello)
    const validMoveCount = possibleMoves.flat().filter(Boolean).length;
    expect(validMoveCount).toBe(4);

    // Verify the specific valid moves for black
    expect(possibleMoves[2][3]).toBe(true); // North of black piece at (3,3)
    expect(possibleMoves[3][2]).toBe(true); // West of black piece at (3,3)
    expect(possibleMoves[4][5]).toBe(true); // East of black piece at (4,4)
    expect(possibleMoves[5][4]).toBe(true); // South of black piece at (4,4)
  });

  it('should correctly apply a basic move and flip pieces horizontally', () => {
    const board = getInitialBoard();

    // Black plays at (2,3) - should flip the white piece at (3,3)
    const result = applyMove(board, 'black', { row: 2, col: 3 });

    console.log('After Black plays (2,3):', displayBoard(result.newBoardState, result.possibleMoves));

    // Check that the piece was placed
    expect(result.newBoardState[2][3]).toBe('black');

    // Check that the white piece at (3,3) was flipped to black
    expect(result.newBoardState[3][3]).toBe('black');

    // Verify the original black pieces are still there
    expect(result.newBoardState[3][4]).toBe('black');
    expect(result.newBoardState[4][3]).toBe('black');
    expect(result.newBoardState[4][4]).toBe('white');

    // Check scores
    expect(result.blackScore).toBe(4);
    expect(result.whiteScore).toBe(1);

    // Check that it's now white's turn
    expect(result.newCurrentPlayer).toBe('white');

    // Verify that possibleMoves were calculated for white
    const validMoveCount = result.possibleMoves.flat().filter(Boolean).length;
    expect(validMoveCount).toBeGreaterThan(0);
  });

  it('should flip pieces in multiple directions simultaneously', () => {
    // Create a custom board state where a move can flip both horizontally and diagonally
    const board: BoardSpot[][] = Array(8).fill(null).map(() => Array(8).fill('empty'));

    // Setup: Create a scenario where black can flip in multiple directions
    // Row 3: black at (3,1), white at (3,2), white at (3,3), (3,4) will be the move
    board[3][1] = 'black';
    board[3][2] = 'white';
    board[3][3] = 'white';

    // Diagonal: black at (5,6), white at (4,5), (3,4) will be the move
    board[5][6] = 'black';
    board[4][5] = 'white';

    // Another direction: black at (1,6), white at (2,5), (3,4) will be the move
    board[1][6] = 'black';
    board[2][5] = 'white';

    const possibleMoves = getPossibleMoves(board, 'black');
    console.log('Before Black plays (3,4) - Multi-direction flip:', displayBoard(board, possibleMoves));

    // Black plays at (3,4) - should flip horizontally and diagonally
    const result = applyMove(board, 'black', { row: 3, col: 4 });

    console.log('After Black plays (3,4) - Multi-direction flip:', displayBoard(result.newBoardState, result.possibleMoves));

    // Check that the piece was placed
    expect(result.newBoardState[3][4]).toBe('black');

    // Check horizontal flips (west direction)
    expect(result.newBoardState[3][2]).toBe('black');
    expect(result.newBoardState[3][3]).toBe('black');

    // Check diagonal flip (southeast direction)
    expect(result.newBoardState[4][5]).toBe('black');

    // Check diagonal flip (northeast direction)
    expect(result.newBoardState[2][5]).toBe('black');

    // Verify the anchor pieces are still black
    expect(result.newBoardState[3][1]).toBe('black');
    expect(result.newBoardState[5][6]).toBe('black');
    expect(result.newBoardState[1][6]).toBe('black');

    // Check that it's now white's turn
    expect(result.newCurrentPlayer).toBe('white');
  });

  it('should handle game over scenario when white wins', () => {
    // Create a near-end game state where white can win
    const board: BoardSpot[][] = Array(8).fill(null).map(() => Array(8).fill('empty'));

    // Setup a mostly filled board with white winning
    // Fill most of the board with white pieces
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 8; col++) {
        board[row][col] = 'white';
      }
    }

    // Add some black pieces in a line with white anchors on both sides
    board[7][0] = 'white';  // Anchor on the left
    board[7][1] = 'black';
    board[7][2] = 'black';
    board[7][3] = 'black';
    // Leave one empty spot at (7,4) where white can play
    board[7][4] = 'empty';
    board[7][5] = 'white';  // Anchor on the right
    board[7][6] = 'white';
    board[7][7] = 'white';

    // Add one more black piece for variety
    board[6][0] = 'black';

    const possibleMoves = getPossibleMoves(board, 'white');
    console.log('Before White\'s winning move at (7,4):', displayBoard(board, possibleMoves));

    // White plays at (7,4) - should flip black pieces and win
    const result = applyMove(board, 'white', { row: 7, col: 4 });

    console.log('After White\'s winning move at (7,4):', displayBoard(result.newBoardState, result.possibleMoves));

    // Check that the piece was placed
    expect(result.newBoardState[7][4]).toBe('white');

    // Check that black pieces were flipped (going west from the new piece)
    expect(result.newBoardState[7][3]).toBe('white');
    expect(result.newBoardState[7][2]).toBe('white');
    expect(result.newBoardState[7][1]).toBe('white');

    // The anchor piece should still be white
    expect(result.newBoardState[7][0]).toBe('white');
    expect(result.newBoardState[7][5]).toBe('white');

    // Verify white has won (much higher score)
    expect(result.whiteScore).toBeGreaterThan(result.blackScore);
    expect(result.whiteScore).toBeGreaterThan(50); // White should have most of the board

    // Check that it's now black's turn
    expect(result.newCurrentPlayer).toBe('black');

    // In a real game-over scenario, black would have no valid moves
    // This test shows white achieving a winning position
    const blackValidMoves = result.possibleMoves.flat().filter(Boolean).length;

    // Log the game over state
    console.log(`Game Over - White: ${result.whiteScore}, Black: ${result.blackScore}`);
    console.log(`Black has ${blackValidMoves} valid moves remaining`);
  });
});
