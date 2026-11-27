// Entry point of the backend (runs on Cloudflare Workers using Hono)
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { MongoClient } from 'mongodb'
import auth from './routes/auth.js'
import places from './routes/places.js'
import trips from './routes/trips.js'
import ai from './routes/ai.js'
import distances from './routes/distances.js'

const app = new Hono()

// CORS: lets ONLY our own frontend websites call this API from the browser
app.use('*', cors({
  origin: (origin, c) => {
    const allowed = (c.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim())
    return allowed.includes(origin) ? origin : null
  },
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// Connect to MongoDB for each request, then close the connection when the request is done.
app.use('/api/*', async (c, next) => {
  const client = new MongoClient(c.env.MONGODB_URI)
  await client.connect()
  c.set('db', client.db('balochistan_tourism'))
  try {
    await next()
  } finally {
    c.executionCtx.waitUntil(client.close())
  }
})

// A simple test route: open the backend link in a browser and you should see this
app.get('/', (c) => c.json({ ok: true, name: 'Balochistan Tourism Planner API' }))

app.route('/api/auth', auth)
app.route('/api/places', places)
app.route('/api/trips', trips)
app.route('/api/distances', distances)
app.route('/api/ai', ai)

app.notFound((c) => c.json({ error: 'Route not found' }, 404))
app.onError((err, c) => {
  console.error(err)
  return c.json({ error: 'Something went wrong on the server' }, 500)
})

export default app
