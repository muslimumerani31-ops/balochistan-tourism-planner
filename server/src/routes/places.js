// CRUD for the "places" collection (Create, Read, Update, Delete)
import { Hono } from 'hono'
import { ObjectId } from 'mongodb'
import { requireAuth } from '../middleware/auth.js'
import { bad, isValidId, readBody, validatePlace } from '../utils.js'
import seed from '../data/balochistan-seed.json' // starter data

const places = new Hono()
places.use('*', requireAuth) // every route below needs a logged-in user

// READ all my places
places.get('/', async (c) => {
  const list = await c.get('db').collection('places').find({ userId: c.get('userId') }).sort({ name: 1 }).toArray()
  return c.json({ places: list })
})

// Add the starter Balochistan places for this user (skips ones already added)
places.post('/seed', async (c) => {
  const col = c.get('db').collection('places')
  const userId = c.get('userId')

  const docs = [
    ...seed.places.map((p) => ({
      seedId: p.id, name: p.name, category: p.category, division: p.division, district: p.district,
      route: p.route || '', routeOrder: p.routeOrder ?? null, knownFor: p.knownFor, bestSeason: p.bestSeason || '',
      riskLevel: p.riskLevel === 'High' ? 'High' : 'Medium', safetyNote: p.safetyNote || '',
      mapQuery: p.mapQuery || p.name, verified: p.verified === true,
    })),
    ...seed.people.map((p) => ({
      seedId: p.id, name: p.name, category: 'person', division: '', district: p.connectedPlace || '',
      route: '', routeOrder: null, knownFor: p.knownFor, bestSeason: '', riskLevel: 'Medium', safetyNote: '',
      mapQuery: p.connectedPlace || p.name, verified: p.verified === true,
    })),
    ...seed.stays.items
      .filter((s) => s.city !== 'Turbat') // no verified Turbat hotel yet
      .map((s) => ({
        seedId: 'stay-' + s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: s.name, category: 'stay',
        division: '', district: s.city, route: '', routeOrder: null, knownFor: s.website, bestSeason: '',
        riskLevel: 'Medium', safetyNote: 'Confirm booking and safety details yourself.', mapQuery: s.name + ' ' + s.city,
        verified: s.verified === true,
      })),
  ]

  const existing = await col.find({ userId, seedId: { $exists: true } }).project({ seedId: 1 }).toArray()
  const have = new Set(existing.map((e) => e.seedId))
  const fresh = docs.filter((d) => !have.has(d.seedId)).map((d) => ({ ...d, userId, createdAt: new Date() }))
  if (fresh.length) await col.insertMany(fresh)
  return c.json({ added: fresh.length })
})

// CREATE a place
places.post('/', async (c) => {
  const body = await readBody(c)
  if (!body) return bad(c, ['Please send valid data'])
  const { errors, value } = validatePlace(body)
  if (errors.length) return bad(c, errors)

  const doc = { ...value, userId: c.get('userId'), createdAt: new Date() }
  const result = await c.get('db').collection('places').insertOne(doc)
  return c.json({ place: { ...doc, _id: result.insertedId } }, 201)
})

// READ one place
places.get('/:id', async (c) => {
  const id = c.req.param('id')
  if (!isValidId(id)) return c.json({ error: 'Place not found' }, 404)
  const place = await c.get('db').collection('places').findOne({ _id: new ObjectId(id), userId: c.get('userId') })
  if (!place) return c.json({ error: 'Place not found' }, 404)
  return c.json({ place })
})

// UPDATE a place
places.put('/:id', async (c) => {
  const id = c.req.param('id')
  if (!isValidId(id)) return c.json({ error: 'Place not found' }, 404)
  const body = await readBody(c)
  if (!body) return bad(c, ['Please send valid data'])
  const { errors, value } = validatePlace(body)
  if (errors.length) return bad(c, errors)

  // The filter includes userId so nobody can edit another user's place
  const result = await c.get('db').collection('places').findOneAndUpdate(
    { _id: new ObjectId(id), userId: c.get('userId') },
    { $set: { ...value, updatedAt: new Date() } },
    { returnDocument: 'after' },
  )
  if (!result) return c.json({ error: 'Place not found' }, 404)
  return c.json({ place: result })
})

// DELETE a place
places.delete('/:id', async (c) => {
  const id = c.req.param('id')
  if (!isValidId(id)) return c.json({ error: 'Place not found' }, 404)
  const db = c.get('db')
  const userId = c.get('userId')

  const result = await db.collection('places').deleteOne({ _id: new ObjectId(id), userId })
  if (result.deletedCount === 0) return c.json({ error: 'Place not found' }, 404)

  // Also remove the place from any trip that used it
  await db.collection('trips').updateMany({ userId }, { $pull: { placeIds: id } })
  return c.json({ message: 'Place deleted' })
})

export default places
