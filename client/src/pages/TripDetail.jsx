// Trip detail: shows the trip and the ONE AI feature ("Plan my trip with AI")
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import Advisory from '../components/Advisory.jsx'

export default function TripDetail() {
  const { id } = useParams()
  const [trip, setTrip] = useState(null)
  const [places, setPlaces] = useState([])
  const [error, setError] = useState('')
  const [question, setQuestion] = useState('')
  const [plan, setPlan] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  useEffect(() => {
    api(`/api/trips/${id}`)
      .then((data) => { setTrip(data.trip); setPlaces(data.places); setPlan(data.trip.aiPlan || '') })
      .catch((err) => setError(err.message))
  }, [id])

  async function askAi() {
    setAiError('')
    if (question.length > 200) return setAiError('Your question is too long (maximum 200 characters)')
    setAiLoading(true)
    try {
      const data = await api('/api/ai/plan', { method: 'POST', body: { tripId: id, question } })
      setPlan(data.plan)
    } catch (err) {
      setAiError(err.message)
    } finally {
      setAiLoading(false)
    }
  }

  if (error) return <main className="container"><p className="error" role="alert">{error}</p><Link to="/trips">Back to trips</Link></main>
  if (!trip) return <main className="container"><p className="muted">Loading trip...</p></main>

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">TRIP</p>
          <h1>{trip.title}</h1>
          <p>{trip.fromCity} to {trip.toCity} · {trip.distanceKm} km · {trip.estimatedHours} hours of travel · {trip.days} days</p>
        </div>
      </section>
      <main className="container">
        <Link to="/trips">&larr; Back to trips</Link>
        <Advisory />

        <section className="card">
          <h2>Stops in order</h2>
          {places.length === 0 && <p className="muted">No places selected. Edit the trip and choose some places.</p>}
          <ol className="stops">
            {places.map((p) => (
              <li key={p._id}><strong>{p.name}</strong> <span className="muted small">({p.category}{p.category !== 'person' && p.category !== 'stay' ? `, risk ${p.riskLevel}` : ''})</span></li>
            ))}
          </ol>
          {trip.notes && <p className="small"><strong>Notes:</strong> {trip.notes}</p>}
        </section>

        <section className="card">
          <h2>AI trip planner</h2>
          <p className="muted small">The AI only uses the places you saved. It does not invent hotels or prices.</p>
          <label>Optional question (for example: what should I carry?)
            <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={200} />
          </label>
          <button className="btn btn-primary" onClick={askAi} disabled={aiLoading || places.length === 0}>
            {aiLoading ? 'Planning... please wait' : 'Plan my trip with AI'}
          </button>
          {aiError && <p className="error" role="alert">{aiError}</p>}
          {plan && <div className="plan">{plan}</div>}
        </section>
      </main>
    </>
  )
}
