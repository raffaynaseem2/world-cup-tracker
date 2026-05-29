import { useState, useEffect } from 'react'
import { getTournamentInfo } from '../services/api'

function Home() {
  const [tournament, setTournament] = useState(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      const data = await getTournamentInfo()
      setTournament(data)
      setLoading(false)
    }
    fetchData()
  }, [])
  
  if(loading) return <p>Loading...</p>

  return(
    <div>
        <h1>{tournament.name}</h1>
        <h2>Host:</h2>
        <p>{tournament.host}</p>
        <h2>Total Teams:</h2>
        <p>{tournament.teams}</p>
        <h2>Total Matches</h2>
        <p>{tournament.matches}</p>
        
    </div>
  )


}

export default Home