import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ForYou } from './pages/ForYou';
import { MyMind } from './pages/MyMind';
import { MyWeek } from './pages/MyWeek';
import { SoftCare } from './pages/SoftCare';
import { Profile } from './pages/Profile';
import { PomodoroProvider } from './store/PomodoroContext';

function App() {
  return (
    <PomodoroProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<ForYou />} />
            <Route path="/mind" element={<MyMind />} />
            <Route path="/week" element={<MyWeek />} />
            <Route path="/care" element={<SoftCare />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </Layout>
      </Router>
    </PomodoroProvider>
  );
}

export default App;
