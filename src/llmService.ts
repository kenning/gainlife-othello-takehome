import type { BoardSpot, Player, Move } from './types';

interface LLMResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export async function getLLMMove(
  boardState: BoardSpot[][],
  currentPlayer: Player,
  apiKey: string,
  model: string,
  possibleMoves: boolean[][]
): Promise<Move> {
  const boardHeader = ' 01234567';
  const boardRows = boardState
    .map((row, rowIndex) => {
      const rowStr = row
        .map((spot) => {
          if (spot === 'black') return 'B';
          if (spot === 'white') return 'W';
          return '.';
        })
        .join('');
      return `${rowIndex}${rowStr}`;
    })
    .join('\n');

  const validMoves: string[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (possibleMoves[row][col]) {
        validMoves.push(`[${row},${col}]`);
      }
    }
  }

  const boardDescription = `${boardHeader}\n${boardRows}`;

  const prompt = `You are playing Othello as ${currentPlayer}. The board state is:
${boardDescription}

Valid moves: ${validMoves.join(', ')}

Please respond with your move in the format: {"row": N, "col": M} where N and M are numbers from 0-7.
Only respond with the JSON object, nothing else.`;

  console.info('Sending prompt: ')
  console.info(prompt)

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`);
  }

  const data: LLMResponse = await response.json();
  const content = data.choices[0].message.content;

  console.info('LLM response:')
  console.info(content)

  const moveMatch = content.match(/\{\s*"row"\s*:\s*(\d+)\s*,\s*"col"\s*:\s*(\d+)\s*\}/);
  if (!moveMatch) {
    throw new Error('Could not parse LLM response');
  }

  const row = parseInt(moveMatch[1], 10);
  const col = parseInt(moveMatch[2], 10);

  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error('Invalid move coordinates from LLM');
  }

  return { row, col };
}
