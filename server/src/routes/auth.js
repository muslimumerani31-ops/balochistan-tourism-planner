// Signup and login routes
import { Hono } from 'hono'
import { sign } from 'hono/jwt'
import bcrypt from 'bcryptjs' // bcryptjs (not bcrypt) because it works on Cloudflare Workers
import { bad, readBody, text } from '../utils.js'

const auth = new Hono()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// A JWT is a signed text that proves who the user is. It expires after 7 days.
async function makeToken(c, userId) {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7
  return sign({ sub: userId, exp }, c.env.JWT_SECRET, 'HS256')
}

// POST /api/auth/signup
auth.post('/signup', async (c) => {
  const body = await readBody(c)
  if (!body) return bad(c, ['Please send valid data'])

  const name = text(body.name)
  const email = text(body.email).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''

  const errors = []
  if (name.length < 2 || name.length > 50) errors.push('Name must be 2 to 50 characters')
  if (!EMAIL_RE.test(email)) errors.push('Please enter a valid email')
  if (password.length < 6 || password.length > 100) errors.push('Password must be at least 6 characters')
  if (errors.length) return bad(c, errors)

  const users = c.get('db').collection('users')
  if (await users.findOne({ email })) return c.json({ error: 'Email already registered' }, 409)

  // Never save the real password. Save a hash (a scrambled version nobody can reverse).
  const passwordHash = await bcrypt.hash(password, 10)
  const result = await users.insertOne({ name, email, passwordHash, createdAt: new Date() })

  const userId = result.insertedId.toString()
  const token = await makeToken(c, userId)
  return c.json({ token, user: { id: userId, name, email } }, 201)
})

// POST /api/auth/login
auth.post('/login', async (c) => {
  const body = await readBody(c)
  if (!body) return bad(c, ['Please send valid data'])

  const email = text(body.email).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''
  if (!email || !password) return bad(c, ['Please enter your email and password'])

  const user = await c.get('db').collection('users').findOne({ email })
  // Same message for "no user" and "wrong password" so attackers learn nothing
  const ok = user && (await bcrypt.compare(password, user.passwordHash))
  if (!ok) return c.json({ error: 'Wrong email or password' }, 401)

  const userId = user._id.toString()
  const token = await makeToken(c, userId)
  return c.json({ token, user: { id: userId, name: user.name, email: user.email } })
})

export default auth
