import { World } from './components/World';

function App() {
  return (
    <div className="App">
      <World />
      <div className="fixed top-4 left-4 text-white z-50 pointer-events-none">
        <h1 className="text-xl font-bold">OLMEET</h1>
        <p className="text-sm opacity-50">Isometric Virtual Office</p>
      </div>
    </div>
  );
}

export default App;
