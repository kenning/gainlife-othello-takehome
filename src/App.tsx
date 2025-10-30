import { Controls } from './components/Controls';
import { Board } from './components/Board';
import "./App.css"

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Othello Take-home for Gain Life</h1>
      <div className='subheading'>Nick McCormick</div>
      <Controls />
      <Board />
    </div>
  );
}

export default App;
