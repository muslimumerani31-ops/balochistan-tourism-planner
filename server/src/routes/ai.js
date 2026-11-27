// THE ONE AI FEATURE: "Plan my trip with AI"
// It reads the user's saved trip and places, then writes a safe, day-by-day plan.
import { Hono } from 'hono'
import { ObjectId } from 'mongodb'
import { requireAuth } from '../middleware/auth.js'
import { ADVISORY, bad, isValidId, readBody, text } from '../utils.js'

const ai = new Hono()
ai.use('*', requireAuth)

const DISCLAIMER = '\n\n' + ADVISORY

// POST /api/ai/plan   body: { tripId, question? }
ai.post('/plan', async (c) => {
  const body = await readBody(c)
  if (!body) return bad(c, ['Please send valid data'])
  if (!isValidId(body.tripId)) return bad(c, ['Please choose a valid trip'])
  const question = text(body.question)
  if (question.length > 200) return bad(c, ['Your question is too long (maximum 200 characters)'])

  // 1. Load the trip and its places (only if they belong to this user)
  const db = c.get('db')
  const userId = c.get('userId')
  const trip = await db.collection('trips').findOne({ _id: new ObjectId(body.tripId), userId })
  if (!trip) return c.json({ error: 'Trip not found' }, 404)
  if (!trip.placeIds.length) return bad(c, ['Add at least one place to this trip first'])

  const found = await db.collection('places')
    .find({ _id: { $in: trip.placeIds.map((i) => new ObjectId(i)) }, userId }).toArray()
  found.sort((a, b) => (a.routeOrder ?? 99) - (b.routeOrder ?? 99) || a.name.localeCompare(b.name))

  // 2. Turn the saved data into text for the AI
  const placeLines = found.map((p, i) =>
    `${i + 1}. ${p.name} (${p.category}, ${p.district || p.division || 'area not set'}). ` +
    `Known for: ${p.knownFor || 'not set'}. Best season: ${p.bestSeason || 'not set'}. ` +
    `Risk: ${p.riskLevel}. Safety note: ${p.safetyNote || 'none'}.`).join('\n')

  const system =
    'You are a careful travel planner for Balochistan, Pakistan. Use ONLY the places and facts given below. ' +
    'Do not invent hotels, prices, phone numbers, distances or events. If something is not in the data, say it is not in the app data. ' +
    'Write in simple English using exactly this format:\n' +
    `1. Day by day plan (${trip.days} days, use the stops in the given order)\n` +
    '2. Best time and what to carry\n' +
    '3. Safety and risk (mention every place marked High risk, and tell the traveller to check official advisories, ' +
    'get any permission needed and travel with a local guide)\n' +
    'Keep it under 250 words.'

  const userMessage =
    `Trip: ${trip.title}. From ${trip.fromCity} to ${trip.toCity}, about ${trip.distanceKm} km, ` +
    `estimated ${trip.estimatedHours} hours of travel, ${trip.days} days, season: ${trip.season || 'not set'}.\n` +
    `Places in order:\n${placeLines}\n` +
    (question ? `Traveller question: ${question}` : 'Please write the plan.')

  // 3. Ask the AI. If it fails we return a clear message instead of crashing.
  let answer = ''
  try {
    const result = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: [{ role: 'system', content: system }, { role: 'user', content: userMessage }],
      max_tokens: 600,
    })
    answer = text(result && result.response)
  } catch (err) {
    console.error('AI error', err)
  }
  if (!answer) return c.json({ error: 'The AI is not available right now. Please try again in a minute' }, 502)

  const plan = answer + DISCLAIMER

  // 4. Save the plan only when the user pressed the button without a question
  if (!question) {
    await db.collection('trips').updateOne({ _id: trip._id, userId }, { $set: { aiPlan: plan } })
  }
  return c.json({ plan, saved: !question })
})

export default ai
