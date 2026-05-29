import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Groups from './pages/Groups'
import Matches from './pages/Matches'
import Teams from './pages/Teams'
import Scorers from './pages/Scorers'
import Navbar from './components/Navbar'

function App() {
  return (
    <div>
      <Navbar/>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/matches" element={<Matches />} />
        <Route path="/teams" element={<Teams />} />
        <Route path="/scorers" element={<Scorers />} />
      </Routes>
    </div>
  )
}

export default App