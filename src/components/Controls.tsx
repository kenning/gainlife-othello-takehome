import { useAppSelector, useAppDispatch } from '../store/hooks';
import { startGame, setLlmApiKey, setGameMode, playLLMMove, setLlmModel } from '../store/gameSlice';

export function Controls() {
  const dispatch = useAppDispatch();
  const {
    gameMode, blackScore, whiteScore, currentPlayer, llmError, loadingLlmResponse, selectedLlmModel,
    gameIsFinished, gameIsFinishedWinner
  } = useAppSelector((state) => state.game);

  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ marginBottom: '10px' }}>
        <button onClick={() => dispatch(startGame())}>Start New Game</button>
      </div>

      <div className="flex-even-spacing">
        <div style={{ marginBottom: '10px' }}>
          <label>
            <input
              type="radio"
              value="2-player"
              checked={gameMode === '2-player'}
              onChange={(e) => dispatch(setGameMode(e.target.value as '2-player'))}
            />
            2-Player
          </label>
          <label style={{ marginLeft: '10px' }}>
            <input
              type="radio"
              value="vs-llm"
              checked={gameMode === 'vs-llm'}
              onChange={(e) => dispatch(setGameMode(e.target.value as 'vs-llm'))}
            />
            Vs. LLM
          </label>
        </div>
      </div>

      {gameMode === 'vs-llm' ? (
        <>
          <div style={{ marginBottom: '10px', textAlign: 'left' }}>
            <label>
              API Key:{' '}
              <input
                type="password"
                onBlur={(e) => dispatch(setLlmApiKey(e.target.value))}
                placeholder="OpenRouter API Key"
              />
            </label>
          </div>
          <div style={{ textAlign: 'left', marginBottom: 10 }}>
            <label >
              Model:{' '}
              <select
                value={selectedLlmModel}
                onChange={(e) => dispatch(setLlmModel(e.target.value))}
              >
                <option value="moonshotai/kimi-k2-0905">Moonshot AI - Kimi K2 (Fast and smart)</option>
                <option value="openai/gpt-4o-mini">OpenAI - GPT-4o Mini</option>
                <option value="openai/gpt-4o">OpenAI - GPT-4o</option>
                <option value="anthropic/claude-3-haiku">Anthropic - Claude 3 Haiku (Fast but unskilled)</option>
                <option value="anthropic/claude-sonnet-4.5">Anthropic - Claude Sonnet 4.5 (SLOW!)</option>
              </select>
            </label>
          </div>
        </>
      ) : null}

      <div className='flex-even-spacing'>
        <div style={{ marginBottom: '10px' }}>
          <strong>Current Player:</strong> {currentPlayer}
        </div>

        <div style={{ marginBottom: '10px' }}>
          <strong>Black Score:</strong> {blackScore} | <strong>White Score:</strong> {whiteScore}
        </div>
      </div>

      {!gameIsFinished && (<div style={{ height: 20 }}>
        {loadingLlmResponse && (
          <div style={{ color: 'blue' }}>Loading LLM response...</div>
        )}

        {llmError && (
          <div style={{ color: 'red' }}>
            Error: {llmError}{' '}
            <button onClick={() => dispatch(playLLMMove())}>Retry LLM Call</button>
          </div>
        )}
      </div>)}

      {gameIsFinished && (
        <div
          style={{
            marginTop: '20px',
            padding: '20px',
            backgroundColor: '#f0f0f0',
            border: '3px solid #333',
            borderRadius: '8px',
            textAlign: 'center',
            fontSize: '24px',
            fontWeight: 'bold',
          }}
        >
          {gameIsFinishedWinner === 'tie' ? (
            <div style={{ color: '#666' }}>Game Over - It's a Tie!</div>
          ) : (
            <div style={{ color: gameIsFinishedWinner === 'black' ? '#000' : '#fff', textShadow: gameIsFinishedWinner === 'white' ? '1px 1px 2px #000' : 'none' }}>
              Game Over - {gameIsFinishedWinner === 'black' ? 'Black' : 'White'} Wins!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
