import { useState, useEffect } from 'react'
import { getGroups } from '../services/api'

function Groups(){

  const [groups, setGroups] = useState(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      const data = await getGroups()
      setGroups(data)
      setLoading(false)
    }
    fetchData()
  }, [])
  
  if(loading) return <p>Loading...</p>

    return (
    <div>
      <h1>Group Standings</h1>
      {Object.keys(groups).map(groupName => (
        <div key={groupName}>
          <h2>Group {groupName}</h2>
          <table>
            <thead>
              <tr>
                <th>Team</th>
                <th>P</th>
                <th>W</th>
                <th>D</th>
                <th>L</th>
                <th>GF</th>
                <th>GA</th>
                <th>GD</th>
                <th>Pts</th>
              </tr>
            </thead>
            <tbody>
              {groups[groupName].map(team => (
                <tr key={team.team}>
                  <td>{team.team}</td>
                  <td>{team.played}</td>
                  <td>{team.won}</td>
                  <td>{team.drawn}</td>
                  <td>{team.lost}</td>
                  <td>{team.goalsFor}</td>
                  <td>{team.goalsAgainst}</td>
                  <td>{team.goalDifference}</td>
                  <td>{team.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  )
}


export default Groups
