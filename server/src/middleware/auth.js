// Auth middleware: runs BEFORE protected routes and checks the JWT token.
import { verify } from 'hono/jwt'

export async function requireAuth(c, next) {
  // The frontend sends:  Authorization: Bearer <token>
  const header = c.req.header('Authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return c.json({ error: 'Please log in first' }, 401)

  try {
    // verify() checks the signature (made with JWT_SECRET) and the expiry time
    const payload = await verify(token, c.env.JWT_SECRET, 'HS256')
    c.set('userId', payload.sub) // save the user id for the route to use
  } catch {
    return c.json({ error: 'Your login has expired. Please log in again' }, 401)
  }
  await next()
}
