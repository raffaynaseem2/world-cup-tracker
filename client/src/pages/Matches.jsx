import { useState, useEffect } from 'react'
import { getMatches } from '../services/api'

function Matches(){
    const [matches, setMatches] = useState(null)
    const [loading, setLoading] = useState(true)
    
    useEffect(() => {
    const fetchData = async () => {
        const data = await getMatches()
        setMatches(data)
        setLoading(false)
    }
    fetchData()
    }, [])
    
    if(loading) return <p>Loading...</p>

    return(
        <div>
            <h1>All Matches</h1>
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Home Team</th>
                        <th>Score</th>
                        <th>Away Team</th>
                        <th>Stage</th>
                    </tr>
                </thead>
                <tbody>
                    {matches.map((match,index)=>(
                        <tr key={match.Matches}>
                            <td>{match.date}</td>
                            <td>{match.homeTeam}</td>
                            <td>{match.homeScore}-{match.awayScore}</td>
                            <td>{match.awayTeam}</td>
                            <td>{match.stage}</td>
                        </tr>
                        
                    ))}
                </tbody>
            </table>
        </div>
    )


}

export default Matches