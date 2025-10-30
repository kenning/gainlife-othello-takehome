import type { BoardSpot as BoardSpotType } from '../types';

interface BoardSpotProps {
  spot: BoardSpotType;
  isPossibleMove: boolean;
  onClick: () => void;
}

export function BoardSpot({ spot, isPossibleMove, onClick }: BoardSpotProps) {
  return (
    <div
      onClick={isPossibleMove ? onClick : undefined}
      style={{
        width: '60px',
        height: '60px',
        border: '1px solid black',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: isPossibleMove ? 'pointer' : 'default',
        backgroundColor: '#2d8c2d',
      }}
    >
      {spot === 'black' && (
        <div
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            backgroundColor: 'black',
          }}
        />
      )}
      {spot === 'white' && (
        <div
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            backgroundColor: 'white',
          }}
        />
      )}
      {isPossibleMove && spot === 'empty' && (
        <div
          style={{
            width: '15px',
            height: '15px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.5)',
          }}
        />
      )}
    </div>
  );
}
