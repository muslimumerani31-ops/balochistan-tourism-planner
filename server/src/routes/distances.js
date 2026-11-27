// Calculate estimated travel time from distance and average speed.
import { Hono } from 'hono'
import { requireAuth } from '../middleware/auth.js'
import { calcHours, bad, readBody } from '../utils.js'

const distances = new Hono()
distances.use('*', requireAuth)

distances.post('/estimate', async (c) => {
  const body = await readBody(c)
  if (!body) return bad(c, ['Please send valid data'])
  const distanceKm = Number(body.distanceKm)
  const avgSpeedKmh = Number(body.avgSpeedKmh)
  const errors = []
  if (!Number.isFinite(distanceKm) || distanceKm <= 0 || distanceKm > 3000) errors.push('Distance must be above 0 and up to 3000 km')
  if (!Number.isFinite(avgSpeedKmh) || avgSpeedKmh < 20 || avgSpeedKmh > 120) errors.push('Average speed must be from 20 to 120 km/h')
  if (errors.length) return bad(c, errors)
  return c.json({ distanceKm, avgSpeedKmh, estimatedHours: calcHours(distanceKm, avgSpeedKmh), note: 'Estimate only; actual travel time may vary.' })
})

export default distances
