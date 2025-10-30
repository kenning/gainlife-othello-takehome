import { useAppSelector, useAppDispatch } from '../store/hooks';
import { play, playLLMMove } from '../store/gameSlice';
import { BoardSpot } from './BoardSpot';

export function Board() {
  const dispatch = useAppDispatch();
  const { boardState, possibleMoves, gameMode, currentPlayer } = useAppSelector(
    (state) => state.game
  );

  const handleSpotClick = (row: number, col: number) => {
    if (!possibleMoves[row][col]) return;

    if (gameMode === 'vs-llm' && currentPlayer === 'white') return;

    dispatch(play({ row, col }));

    if (gameMode === 'vs-llm' && currentPlayer === 'black') {
      dispatch(playLLMMove());
    }
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(8, 60px)',
        gridTemplateRows: 'repeat(8, 60px)',
        gap: '0',
      }}
    >
      {boardState.map((row, rowIndex) =>
        row.map((spot, colIndex) => (
          <BoardSpot
            key={`${rowIndex}-${colIndex}`}
            spot={spot}
            isPossibleMove={possibleMoves[rowIndex][colIndex]}
            onClick={() => handleSpotClick(rowIndex, colIndex)}
          />
        ))
      )}
    </div>
  );
}
