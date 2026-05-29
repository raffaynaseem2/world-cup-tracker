const SPELLING_VARIANTS = {
  // Spelling corrections
  'salem al dawasari': 'Salem Al Dawsari',

  // Incomplete name corrections  
  'mbappe': 'Kylian Mbappé',
  'rashford': 'Marcus Rashford',
  'foden': 'Phil Foden',
  'pulisic': 'Christian Pulisic',
  'freuler': 'Remo Freuler',
  'koulibaly': 'Kalidou Koulibaly',
  'mac allister': 'Alexis Mac Allister',
  'vinicius': 'Vinícius Jr.',
}

const SUFFIXES = new Set(['jr', 'sr', 'ii', 'iii', 'iv'])

const normalizePlayerName = (name) => {
  if (!name) return 'unknown'

  const words = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove accents
    .replace(/[^a-z\s]/g, '')        // remove ALL punctuation including dots
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(word => word.length > 0 && !SUFFIXES.has(word))

  const normalized = words.join(' ')
  return normalized || 'unknown'
}

const getDisplayName = (name) => {
  if (!name) return 'Unknown'

  const normalizedKey = normalizePlayerName(name)
  
  // Look up by normalized key
  const corrected = SPELLING_VARIANTS[normalizedKey]
  if (corrected) return corrected

  return name
}

const preferFullName = (existing, incoming) => {
  // Always prefer the longer more complete name
  // "Kylian Mbappé" beats "Mbappé"
  // "Marcus Rashford" beats "Rashford"
  return incoming.split(' ').length > existing.split(' ').length
    ? incoming
    : existing
}

const transformGoal = (goal) => ({
  name: goal.name,
  minute: goal.minute,
  offset: goal.offset || 0,
  displayMinute: goal.offset
    ? `${goal.minute}+${goal.offset}'`
    : `${goal.minute}'`,
  penalty: goal.penalty || false,
  ownGoal: goal.owngoal || false
})

const transformMatch = (match) => {
    const ft = match.score?.ft
    const et = match.score?.et
    const pen = match.score?.p
    if (match.score?.p) {
  console.log('PENALTY MATCH:', match.team1, 'vs', match.team2)
  console.log('Raw score:', JSON.stringify(match.score))
}

    const finalHome = et ? et[0] : ft ? ft[0]:null
    const finalAway = et ? et[1] : ft ? ft[1]:null

    const wentToPenalties = !!pen
    const penaltyWinner = pen ? pen[0] > pen[1] ? 'home' : 'away' : null
  return {
    round: match.round,
    date: match.date,
    time: match.time,
    group: match.group || 'Knockout',
    stadium: match.ground || null,
    homeTeam: match.team1,
    awayTeam: match.team2,
    score: {
      homeGoals: finalHome,
      awayGoals: finalAway,
      halfTimeHome: match.score?.ht?.[0] ?? null,
      halfTimeAway: match.score?.ht?.[1] ?? null,
      penaltyHome: pen ? pen[0] : null,
      penaltyAway: pen ? pen[1] : null,
      wentToPenalties,
      penaltyWinner
    },
    goalScorers: {
      home: (match.goals1 || []).map(transformGoal),
      away: (match.goals2 || []).map(transformGoal)
    },
    status: match.score ? 'finished' : 'upcoming'
  }
}

const transformAllMatches = (data) => {
  return data.matches.map(match => transformMatch(match))
}

const calculateGroups = (matches) => {
  const groups = {}

  const groupMatches = matches.filter(
    m => m.group !== 'Knockout' && m.status === 'finished'
  )

  groupMatches.forEach(match => {
    const { homeTeam, awayTeam, score, group } = match
    const { homeGoals, awayGoals } = score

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

const calculateTeamStats = (matches) => {
    const teams = {}
    matches.forEach(match => {
        if(match.status !== 'finished') return

        const {homeTeam, awayTeam, score, group, round} = match
        const {homeGoals, awayGoals} = score

        ;[homeTeam, awayTeam].forEach(teamName => {
            if(!teams[teamName]){
                teams[teamName] = {
                    team: teamName,
                    group: group !== 'Knockout' ? group : teams[teamName]?.group || 'Unknown',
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

        home.goalDifference = home.goalsFor - home.goalsAgainst
        away.goalDifference = away.goalsFor - away.goalsAgainst

        if(awayGoals === 0) home.cleanSheets++
        if(homeGoals === 0) away.cleanSheets++

        if(homeGoals > awayGoals){
            home.won++, away.lost++
        } else if(homeGoals < awayGoals){
            home.lost++, away.won++
        } else {
            if(match.score.wentToPenalties){
                if(match.score.penaltyWinner === 'home'){
                    home.won++, away.lost++
                } else {
                    away.won++, home.lost++
                }
            } else {
                home.drawn++, away.drawn++
            }
        }

        const homeResult = homeGoals > awayGoals ? 'W'
        : homeGoals < awayGoals ? 'L'
        : match.score.wentToPenalties
            ? match.score.penaltyWinner === 'home' ? 'W' : 'L'
            : 'D'
        const awayResult = awayGoals > homeGoals ? 'W'
        : awayGoals < homeGoals ? 'L'
        : match.score.wentToPenalties
            ? match.score.penaltyWinner === 'away' ? 'W' : 'L'
            : 'D'

        home.matches.push({
            opponent: awayTeam,
            venue: "home",
            round,
            goalsFor: homeGoals,
            goalsAgainst: awayGoals,
            result: homeResult
        })
        away.matches.push({
            opponent: homeTeam,
            venue: "away",
            round,
            goalsFor: awayGoals,
            goalsAgainst: homeGoals,
            result: awayResult
        })

    })
    return teams
}

module.exports = { transformMatch, transformAllMatches, calculateGroups, calculateTopScorers, calculateTeamStats }