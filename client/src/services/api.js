import axios from 'axios'

const BASE_URL = 'http://localhost:5000/api'

const api = axios.create({
  baseURL: BASE_URL
})

export const getTournamentInfo = async () => {
  const response = await api.get('/tournament')
  return response.data
}

export const getGroups = async () => {
  const response = await api.get('/groups')
  return response.data
}

export const getScorers = async () => {
  const response = await api.get('/scorers')
  return response.data
}

export const getMatches = async () => {
  const response = await api.get('/matches')
  return response.data
}

export const getTeams = async () => {
  const response = await api.get('/teams')
  return response.data
}