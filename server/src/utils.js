// Helper functions and rules used by many routes.
import { ObjectId } from 'mongodb'

export const CATEGORIES = ['sea', 'nature', 'heritage', 'village', 'person', 'stay']
// We never allow "Low" because travel advisories do not support calling any Balochistan place low risk.
export const RISK_LEVELS = ['Medium', 'High']

export const ADVISORY =
  'Check official travel advisories before you go. Governments advise caution or no travel in parts of Balochistan. ' +
  'Get any permission needed and travel with a local guide.'

// Turn any value into a trimmed string ('' if it is not text)
export const text = (v) => (typeof v === 'string' ? v.trim() : '')

// A MongoDB id is exactly 24 hex letters. This blocks bad ids before they reach the database.
export const isValidId = (id) => typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id) && ObjectId.isValid(id)

// Read the JSON body. Returns null if the body is missing or broken.
export async function readBody(c) {
  try {
    const body = await c.req.json()
    return body && typeof body === 'object' ? body : null
  } catch {
    return null
  }
}

// Send a 400 error with a clear message (first error) and the full list.
export const bad = (c, errors) => c.json({ error: errors[0], errors }, 400)

// ---------- PLACE validation ----------
const PLACE_TEXT_FIELDS = {
  division: ['Division', 60],
  district: ['District', 120],
  route: ['Route', 30],
  knownFor: ['Known for', 400],
  bestSeason: ['Best season', 60],
  safetyNote: ['Safety note', 300],
  mapQuery: ['Map search text', 120],
}

export function validatePlace(b) {
  const errors = []
  const name = text(b.name)
  if (name.length < 2 || name.length > 100) errors.push('Place name must be 2 to 100 characters')
  if (!CATEGORIES.includes(b.category)) errors.push('Please choose a valid category')
  const riskLevel = b.riskLevel || 'Medium'
  if (!RISK_LEVELS.includes(riskLevel)) errors.push('Risk level must be Medium or High')

  const value = { name, category: b.category, riskLevel, verified: b.verified === true }
  for (const [key, [label, max]] of Object.entries(PLACE_TEXT_FIELDS)) {
    const t = text(b[key])
    if (t.length > max) errors.push(`${label} is too long (maximum ${max} characters)`)
    value[key] = t
  }

  let routeOrder = null
  if (b.routeOrder !== undefined && b.routeOrder !== null && b.routeOrder !== '') {
    routeOrder = Number(b.routeOrder)
    if (!Number.isInteger(routeOrder) || routeOrder < 1 || routeOrder > 99) {
      errors.push('Stop number must be a whole number from 1 to 99')
    }
  }
  value.routeOrder = routeOrder
  return { errors, value }
}

// ---------- TRIP validation ----------
// Travel time = driving time + 15 minutes of rest for every 2 hours of driving.
export function calcHours(distanceKm, speedKmh) {
  const driving = distanceKm / speedKmh
  const rest = Math.floor(driving / 2) * 0.25
  return Math.round((driving + rest) * 10) / 10
}

export function validateTrip(b) {
  const errors = []
  const title = text(b.title)
  const fromCity = text(b.fromCity)
  const toCity = text(b.toCity)
  if (title.length < 3 || title.length > 80) errors.push('Trip title must be 3 to 80 characters')
  if (fromCity.length < 2 || fromCity.length > 60) errors.push('Please enter where you start (2 to 60 characters)')
  if (toCity.length < 2 || toCity.length > 60) errors.push('Please enter where you are going (2 to 60 characters)')

  const distanceKm = Number(b.distanceKm)
  if (!Number.isFinite(distanceKm) || distanceKm <= 0 || distanceKm > 3000) {
    errors.push('Distance must be a number above 0 and up to 3000 km')
  }
  const avgSpeedKmh = Number(b.avgSpeedKmh)
  if (!Number.isFinite(avgSpeedKmh) || avgSpeedKmh < 20 || avgSpeedKmh > 120) {
    errors.push('Average speed must be a number from 20 to 120 km/h')
  }
  const days = Number(b.days)
  if (!Number.isInteger(days) || days < 1 || days > 14) errors.push('Days must be a whole number from 1 to 14')

  const season = text(b.season)
  const notes = text(b.notes)
  if (season.length > 30) errors.push('Season is too long (maximum 30 characters)')
  if (notes.length > 500) errors.push('Notes are too long (maximum 500 characters)')

  let placeIds = []
  if (b.placeIds !== undefined) {
    if (!Array.isArray(b.placeIds) || b.placeIds.length > 30 || !b.placeIds.every(isValidId)) {
      errors.push('Selected places are not valid (maximum 30)')
    } else {
      placeIds = [...new Set(b.placeIds)]
    }
  }

  const value = { title, fromCity, toCity, distanceKm, avgSpeedKmh, days, season, notes, placeIds }
  if (errors.length === 0) value.estimatedHours = calcHours(distanceKm, avgSpeedKmh)
  return { errors, value }
}
