import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ForYou } from './pages/ForYou';
import { MyMind } from './pages/MyMind';
import { MyWeek } from './pages/MyWeek';
import { PomodoroProvider } from './store/PomodoroContext';

function App() {
  return (
    <PomodoroProvider>
      <Router>
        <Layout>
        <Routes>
          <Route path="/" element={<ForYou />} />
          {/* Fakes routes for now to ensure navigation works */}
          <Route path="/mind" element={<MyMind />} />
          <Route path="/week" element={<MyWeek />} />
          <Route path="/care" element={<div className="p-4" style={{padding: '2rem'}}><h2>Soft Care</h2><p>Lo haremos en la siguiente fase.</p></div>} />
          <Route path="/profile" element={<div className="p-4" style={{padding: '2rem'}}><h2>Profile</h2><p>Lo haremos en la siguiente fase.</p></div>} />
        </Routes>
        </Layout>
      </Router>
    </PomodoroProvider>
  );
}

export default App;
