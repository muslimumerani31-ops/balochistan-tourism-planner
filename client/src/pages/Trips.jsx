// My trips: list with full CRUD
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import Advisory from '../components/Advisory.jsx'
import TripForm from '../components/TripForm.jsx'

export default function Trips() {
  const [trips, setTrips] = useState([])
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState(null) // null = closed, {} = new, trip = edit

  async function load() {
    try {
      const [t, p] = await Promise.all([api('/api/trips'), api('/api/places')])
      setTrips(t.trips)
      setPlaces(p.places)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  async function remove(trip) {
    if (!window.confirm(`Delete "${trip.title}"?`)) return
    setError(''); setMessage('')
    try {
      await api(`/api/trips/${trip._id}`, { method: 'DELETE' })
      setTrips(trips.filter((t) => t._id !== trip._id))
      setMessage('Trip deleted.')
    } catch (err) {
      setError(err.message)
    }
  }

  function saved() {
    setEditing(null)
    setMessage('Trip saved.')
    load()
  }

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">MY TRIPS</p>
          <h1>Your trips</h1>
          <p>Save a trip, choose its places, then let the AI write a safe plan.</p>
        </div>
      </section>
      <main className="container">
        <Advisory />
        {message && <p className="success" role="status">{message}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {editing ? (
          <TripForm trip={editing} places={places} onSaved={saved} onCancel={() => setEditing(null)} />
        ) : (
          <>
            <div className="row"><button className="btn btn-primary" onClick={() => setEditing({})}>Plan a new trip</button></div>
            {loading && <p className="muted">Loading trips...</p>}
            {!loading && trips.length === 0 && <p className="card muted">No trips yet. Press "Plan a new trip" to start.</p>}
            <div className="cards">
              {trips.map((t) => (
                <article className="card" key={t._id}>
                  <h3>{t.title}</h3>
                  <p className="muted small">{t.fromCity} to {t.toCity} · {t.distanceKm} km · {t.days} days</p>
                  <p><strong>{t.estimatedHours} hours</strong> of travel, including rest stops</p>
                  <p className="small">{t.placeIds.length} places selected{t.aiPlan ? ' · AI plan saved' : ''}</p>
                  <div className="row">
                    <Link className="btn btn-primary" to={`/trips/${t._id}`}>Open</Link>
                    <button className="btn btn-light" onClick={() => setEditing(t)}>Edit</button>
                    <button className="btn btn-danger" onClick={() => remove(t)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </>
  )
}
