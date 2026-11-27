// CRUD for the "trips" collection
import { Hono } from 'hono'
import { ObjectId } from 'mongodb'
import { requireAuth } from '../middleware/auth.js'
import { bad, isValidId, readBody, validateTrip } from '../utils.js'

const trips = new Hono()
trips.use('*', requireAuth)

// Check that every selected place really belongs to this user
async function placesAreMine(db, userId, ids) {
  if (ids.length === 0) return true
  const count = await db.collection('places').countDocuments({ _id: { $in: ids.map((i) => new ObjectId(i)) }, userId })
  return count === ids.length
}

// READ all my trips (newest first)
trips.get('/', async (c) => {
  const list = await c.get('db').collection('trips').find({ userId: c.get('userId') }).sort({ createdAt: -1 }).toArray()
  return c.json({ trips: list })
})

// CREATE a trip. The server calculates estimatedHours.
trips.post('/', async (c) => {
  const body = await readBody(c)
  if (!body) return bad(c, ['Please send valid data'])
  const { errors, value } = validateTrip(body)
  if (errors.length) return bad(c, errors)

  const db = c.get('db')
  const userId = c.get('userId')
  if (!(await placesAreMine(db, userId, value.placeIds))) return bad(c, ['One of the selected places was not found'])

  const doc = { ...value, aiPlan: '', userId, createdAt: new Date() }
  const result = await db.collection('trips').insertOne(doc)
  return c.json({ trip: { ...doc, _id: result.insertedId } }, 201)
})

// READ one trip together with its places
trips.get('/:id', async (c) => {
  const id = c.req.param('id')
  if (!isValidId(id)) return c.json({ error: 'Trip not found' }, 404)
  const db = c.get('db')
  const userId = c.get('userId')

  const trip = await db.collection('trips').findOne({ _id: new ObjectId(id), userId })
  if (!trip) return c.json({ error: 'Trip not found' }, 404)

  const found = trip.placeIds.length
    ? await db.collection('places').find({ _id: { $in: trip.placeIds.map((i) => new ObjectId(i)) }, userId }).toArray()
    : []
  // Put the places in the same order the traveller will visit them
  found.sort((a, b) => (a.routeOrder ?? 99) - (b.routeOrder ?? 99) || a.name.localeCompare(b.name))
  return c.json({ trip, places: found })
})

// UPDATE a trip
trips.put('/:id', async (c) => {
  const id = c.req.param('id')
  if (!isValidId(id)) return c.json({ error: 'Trip not found' }, 404)
  const body = await readBody(c)
  if (!body) return bad(c, ['Please send valid data'])
  const { errors, value } = validateTrip(body)
  if (errors.length) return bad(c, errors)

  const db = c.get('db')
  const userId = c.get('userId')
  if (!(await placesAreMine(db, userId, value.placeIds))) return bad(c, ['One of the selected places was not found'])

  const result = await db.collection('trips').findOneAndUpdate(
    { _id: new ObjectId(id), userId },
    { $set: { ...value, updatedAt: new Date() } },
    { returnDocument: 'after' },
  )
  if (!result) return c.json({ error: 'Trip not found' }, 404)
  return c.json({ trip: result })
})

// DELETE a trip
trips.delete('/:id', async (c) => {
  const id = c.req.param('id')
  if (!isValidId(id)) return c.json({ error: 'Trip not found' }, 404)
  const result = await c.get('db').collection('trips').deleteOne({ _id: new ObjectId(id), userId: c.get('userId') })
  if (result.deletedCount === 0) return c.json({ error: 'Trip not found' }, 404)
  return c.json({ message: 'Trip deleted' })
})

export default trips
