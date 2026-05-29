const matchData = require('../data/matches/43/106.json')

const getAllMatches = () => {
    return matchData.map(match => {
        return {
            matchID: match.match_id,
            date: match.match_date,
            kickOff: match.kick_off,
            stadium: match.stadium.name.trim(),
            homeTeam: match.home_team.home_team_name,
            awayTeam: match.away_team.away_team_name,
            homeScore: match.home_score,
            awayScore: match.away_score,
            group: match.home_team.home_team_group,
            stage: match.competition_stage.name,
            matchWeek: match.match_week
        }
    })
}

const fs = require('fs')
const path = require('path')

const getMatchEvents = (matchId) => {
  const filePath = path.join(__dirname, '../data/events/', `${matchId}.json`)
  const raw = fs.readFileSync(filePath, 'utf8')
  return JSON.parse(raw)
}

const getMatchStats = (matchID) => {
    const events = getMatchEvents(matchID)
    const shots = events.filter(e => e.type.name === 'Shot')

    const stats = {}

    shots.forEach(shot => {
        const teamName = shot.team.name
        if(!stats[teamName]){
            stats[teamName] = {shots: 0, shotsOnTarget: 0, goals: 0, xG: 0}
        }
        stats[teamName].shots++
        stats[teamName].xG += shot.shot.statsbomb_xg
        if(shot.shot.outcome.name === 'Goal' || shot.shot.outcome.name === 'Saved'){
            stats[teamName].shotsOnTarget++
        }
        if(shot.shot.outcome.name === 'Goal'){
            stats[teamName].goals++
        }
    })
    return stats
}

const getMatchShots = (matchID) => {
    const events = getMatchEvents(matchID)
    const shots = events.filter(e => e.type.name === 'Shot')

    return shots.map(shot => {
        return{
            player: shot.player.name,
            team: shot.team.name,
            location: shot.location,
            xG: shot.shot.statsbomb_xg,
            outcome: shot.shot.outcome.name,
            penalty: shot.shot.type.name === 'Penalty'
        }
    })
}

const getPlayerStats = (matchID) => {
    const events = getMatchEvents(matchID)
    const shots = events.filter(e => e.type.name === 'Shot')

    const stats = {}

    shots.forEach( shot => {
        const playerName = shot.player.name
        if(!stats[playerName]){
            stats[playerName] = {player: playerName, team: shot.team.name, shots: 0, goals: 0, xG: 0}
        }
        stats[playerName].shots++
        stats[playerName].xG += shot.shot.statsbomb_xg

        if(shot.shot.outcome.name === 'Goal'){
            stats[playerName].goals++
        }

    })
    return stats
}


const configureGroups = () => {
    const groups = {}
    const matches = getAllMatches()
    
    matches.forEach(match => {
        if(match.group === null) return

        const group = match.group
        const homeTeam = match.homeTeam
        const awayTeam = match.awayTeam
        const homeGoals = match.homeScore
        const awayGoals = match.awayScore

        if (!groups[group]) groups[group] = {}

        if (!groups[group][homeTeam]) {
            groups[group][homeTeam] = {
                team: homeTeam,
                played: 0, won: 0, drawn: 0, lost: 0,
                goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0
            }
        }
        if (!groups[group][awayTeam]) {
            groups[group][awayTeam] = {
                team: awayTeam,
                played: 0, won: 0, drawn: 0, lost: 0,
                goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0
            }
        }
        const home = groups[group][homeTeam]
        const away = groups[group][awayTeam]

        home.played++
        away.played++

        home.goalsFor += homeGoals
        home.goalsAgainst += awayGoals
        away.goalsFor += awayGoals
        away.goalsAgainst += homeGoals

        home.goalDifference = home.goalsFor - home.goalsAgainst
        away.goalDifference = away.goalsFor - away.goalsAgainst

        if (homeGoals > awayGoals) {
        home.won++; home.points += 3; away.lost++
        } else if (homeGoals < awayGoals) {
        away.won++; away.points += 3; home.lost++
        } else {
        home.drawn++; away.drawn++; home.points++; away.points++
        }
    })
    const result = {}
    Object.keys(groups).sort().forEach(groupName => {
    result[groupName] = Object.values(groups[groupName]).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference
      return b.goalsFor - a.goalsFor
    })
  })

  return result
}

const calculateTopScorers = (matches) => {
  const scorers = {}

  matches.forEach(match => {
    const allGoals = [
      ...match.goalScorers.home,
      ...match.goalScorers.away
    ]

    allGoals.forEach(goal => {
      if (goal.ownGoal) return

      const displayName = getDisplayName(goal.name)
      const key = normalizePlayerName(displayName)

      if (!scorers[key]) {
        scorers[key] = {
          player: displayName,
          goals: 0,
          penalties: 0
        }
      } else {
        // Always keep the most complete version of the name
        scorers[key].player = preferFullName(scorers[key].player, displayName)
      }

      scorers[key].goals++
      if (goal.penalty) scorers[key].penalties++
    })
  })

  return Object.values(scorers).sort((a, b) => b.goals - a.goals)
}

const findTopScorers = () => {
    const matches = getAllMatches()
    const scorers = {}

    matches.forEach(match => {
        const events = getMatchEvents(match.matchID)
        const shots = events.filter(e => e.type.name === 'Shot')
        const goals = shots.filter(s => s.shot.outcome.name === 'Goal' && s.period !== 5)
        goals.forEach(goal => {

            const playerName = goal.player.name
            if(!scorers[playerName]){
                scorers[playerName] = { player: playerName, goals: 0, penalties: 0 }
            }

            scorers[playerName].goals++
            if(goal.shot.type.name === 'Penalty'){
                scorers[playerName].penalties++
            }
        })
    })
    return Object.values(scorers).sort((a, b) => b.goals - a.goals)

}

const configureTeamStats = () => {
    const teams = {}
    const matches = getAllMatches()
    matches.forEach(match => {
        const group = match.group
        const homeTeam = match.homeTeam
        const awayTeam = match.awayTeam
        const homeGoals = match.homeScore
        const awayGoals = match.awayScore

        console.log('homeTeam:', homeTeam, 'awayTeam:', awayTeam)

        ;[homeTeam, awayTeam].forEach(teamName => {
            if(!teams[teamName]){
                teams[teamName] = {
                    team: teamName,
                    group: null,
                    played: 0,
                    won: 0,
                    drawn: 0,
                    lost: 0,
                    goalsFor: 0,
                    goalsAgainst: 0,
                    goalDifference: 0,
                    cleanSheets: 0,
                    matches: []
                }
            }
        })

        const home = teams[homeTeam]
        const away = teams[awayTeam]

        if(group !== 'Knockout'){
            home.group = group
            away.group = group
        }

        home.played++
        away.played++

        home.goalsFor += homeGoals
        away.goalsFor += awayGoals
        home.goalsAgainst += awayGoals
        away.goalsAgainst += homeGoals

        if(awayGoals === 0) home.cleanSheets++
        if(homeGoals === 0) away.cleanSheets++

        home.goalDifference = home.goalsFor - home.goalsAgainst
        away.goalDifference = away.goalsFor - away.goalsAgainst

        if(homeGoals > awayGoals){
            home.won++, away.lost++
        } else if(homeGoals < awayGoals){
            home.lost++, away.won++
        } else {
                home.drawn++, away.drawn++          
        }

        const homeResult = homeGoals > awayGoals ? 'W' : homeGoals < awayGoals ? 'L' : 'D'
        const awayResult = homeGoals < awayGoals ? 'W' : homeGoals > awayGoals ? 'L' : 'D'

        home.matches.push({
            opponent: awayTeam,
            venue: "home",
            round: match.stage,
            goalsFor: homeGoals,
            goalsAgainst: awayGoals,
            result: homeResult
        })
        away.matches.push({
            opponent: homeTeam,
            venue: "away",
            round: match.stage,
            goalsFor: awayGoals,
            goalsAgainst: homeGoals,
            result: awayResult
        })

    })

    return teams
}

module.exports = { getAllMatches, getMatchEvents, getMatchStats, getMatchShots, getPlayerStats, configureGroups, findTopScorers, configureTeamStats }