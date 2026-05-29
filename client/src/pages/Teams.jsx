import { useState, useEffect } from 'react'
import { getTeams } from '../services/api'

function Teams() {
    const [teams, setTeams] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            const data = await getTeams()
            setTeams(data)
            setLoading(false)
        }
        fetchData()
    }, [])

    if (loading) return <p>Loading...</p>

    return (
        <table>
            <thead>
                <tr>
                    <th>Team</th>
                    <th>Group</th>
                    <th>Played</th>
                    <th>Won</th>
                    <th>Drawn</th>
                    <th>Lost</th>
                    <th>Goals For</th>
                    <th>Goals Against</th>
                    <th>Goal Difference</th>
                    <th>Cleansheets</th>
                </tr>
            </thead>
            <tbody>
                {Object.keys(teams).map(teamName => (
                    <tr key={teamName}>
                        <td>{teamName}</td>
                        <td>{teams[teamName].group}</td>
                        <td>{teams[teamName].played}</td>
                        <td>{teams[teamName].won}</td>
                        <td>{teams[teamName].drawn}</td>
                        <td>{teams[teamName].lost}</td>
                        <td>{teams[teamName].goalsFor}</td>
                        <td>{teams[teamName].goalsAgainst}</td>
                        <td>{teams[teamName].goalDifference}</td>
                        <td>{teams[teamName].cleanSheets}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

export default Teams