import { useState, useEffect } from 'react'
import { getScorers } from '../services/api'



function Scorers() {
  const [scorers, setScorers] = useState(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      const data = await getScorers()
      setScorers(data)
      setLoading(false)
    }
    fetchData()
  }, [])
  
  if(loading) return <p>Loading...</p>

  return (
    <div>
      <h1>Top Scorers</h1>
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Goals</th>
                <th>Penalties</th>
              </tr>
            </thead>
            <tbody>
              {scorers.map((scorers,index)=>(
                <tr key={scorers.player}>
                  <td>{index+1}</td>
                  <td>{scorers.player}</td>
                  <td>{scorers.goals}</td>
                  <td>{scorers.penalties}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
  )
}
export default Scorers