const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const NodeCache = require('node-cache')
const { getAllMatches, getMatchStats, getMatchShots, getPlayerStats, configureGroups, findTopScorers, configureTeamStats } = require('./utils/statsbombParser')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const cache = new NodeCache({ stdTTL: 3600 }) // cache for 1 hour

app.use(cors())
app.use(express.json())

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'World Cup Tracker API is running' })
})

// Tournament info
app.get('/api/tournament', (req, res) => {
  res.json({
    name: 'FIFA World Cup 2026',
    host: 'USA, Canada, Mexico',
    teams: 48,
    matches: 104
  })
})

// Matches route - fetches real Qatar 2022 data
app.get('/api/matches',  (req, res) => {
  try {
    const cacheKey = 'qatar2022_matches'

    // Check cache first
    const cached = cache.get(cacheKey)
    if (cached) {
      return res.json(cached)
    }

    // const raw = await getRawData()
    const transformed = getAllMatches()
    cache.set(cacheKey, transformed)
    res.json(transformed)

  } catch (error) {
    console.error('Error fetching matches:', error.message)
    res.status(500).json({ error: 'Failed to fetch match data' })
  }
})

app.get('/api/matches/:id/stats', (req,res) => {
  const id = req.params.id

    try {
    const cacheKey = `match_stats_${id}`
    // Check cache first
    const cached = cache.get(cacheKey)
    if (cached) {
      return res.json(cached)
    }

    // const raw = await getRawData()
    const transformed = getMatchStats(id)
    cache.set(cacheKey, transformed)
    res.json(transformed)

  } catch (error) {
    console.error('Error fetching matches:', error.message)
    res.status(500).json({ error: 'Failed to fetch match data' })
  }
})

app.get('/api/matches/:id/shots', (req,res) => {
  const id = req.params.id

    try {
    const cacheKey = `match_shots_${id}`
    // Check cache first
    const cached = cache.get(cacheKey)
    if (cached) {
      return res.json(cached)
    }

    // const raw = await getRawData()
    const transformed = getMatchShots(id)
    cache.set(cacheKey, transformed)
    res.json(transformed)

  } catch (error) {
    console.error('Error fetching matches:', error.message)
    res.status(500).json({ error: 'Failed to fetch match data' })
  }
})

app.get('/api/groups',  (req, res) => {
  try {
    const cacheKey = 'qatar2022_groups'

    const cached = cache.get(cacheKey)
    if (cached) {
      console.log('Returning cached groups')
      return res.json(cached)
    }


    const groups = configureGroups()

    cache.set(cacheKey, groups)
    console.log('Calculated and cached groups')
    res.json(groups)

  } catch (error) {
    console.error('Error calculating groups:', error.message)
    res.status(500).json({ error: 'Failed to calculate group standings' })
  }
})

app.get('/api/scorers',  (req, res) => {
  try {
    const cacheKey = 'qatar2022_scorers'
    const cached = cache.get(cacheKey)
    if(cached){
      console.log('Returning cached scorers')
      return res.json(cached)
    }
    const scorers = findTopScorers()
    cache.set(cacheKey, scorers)
    res.json(scorers)
  } catch(error){
    console.log('Error calculating scorers:', error.message)
    res.status(500).json({
      error: 'Failed to calculate scorers'
    })
  }
})


app.get('/api/teams',  (req, res) => {
  try {
    const cacheKey = 'qatar2022_teams'
    const cached = cache.get(cacheKey)
    if (cached) {
      console.log('Returning cached teams')
      return res.json(cached)
    }

    const teams = configureTeamStats()

    cache.set(cacheKey, teams)
    console.log('Calculated and cached team stats')
    res.json(teams)

  } catch (error) {
    console.error('Error calculating team stats:', error.message)
    res.status(500).json({ error: 'Failed to calculate team stats' })
  }
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})