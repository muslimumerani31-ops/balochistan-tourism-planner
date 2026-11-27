// Form to add or edit a trip. The user also picks which saved places belong to the trip.
import { useState } from 'react'
import { api } from '../api.js'

export default function TripForm({ trip, places, onSaved, onCancel }) {
  const editing = Boolean(trip && trip._id)
  const [form, setForm] = useState({
    title: trip?.title || '', fromCity: trip?.fromCity || 'Karachi', toCity: trip?.toCity || 'Gwadar',
    distanceKm: trip?.distanceKm ?? '', avgSpeedKmh: trip?.avgSpeedKmh ?? 70, days: trip?.days ?? 3,
    season: trip?.season || 'Nov to Feb', notes: trip?.notes || '',
  })
  const [placeIds, setPlaceIds] = useState(trip?.placeIds || [])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const toggle = (id) => setPlaceIds(placeIds.includes(id) ? placeIds.filter((x) => x !== id) : [...placeIds, id])

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (form.title.trim().length < 3) return setError('Trip title must be at least 3 characters')
    if (!(Number(form.distanceKm) > 0)) return setError('Distance must be a number above 0')
    setSaving(true)
    try {
      const data = await api(editing ? `/api/trips/${trip._id}` : '/api/trips', {
        method: editing ? 'PUT' : 'POST',
        body: { ...form, placeIds },
      })
      onSaved(data.trip)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const sorted = [...places].sort((a, b) => (a.route || 'zz').localeCompare(b.route || 'zz') || (a.routeOrder ?? 99) - (b.routeOrder ?? 99))

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit trip' : 'Plan a new trip'}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <label>Trip title<input name="title" value={form.title} onChange={change} placeholder="Makran Coast, 3 days" /></label>
      <div className="grid-2">
        <label>Start city<input name="fromCity" value={form.fromCity} onChange={change} /></label>
        <label>End city<input name="toCity" value={form.toCity} onChange={change} /></label>
      </div>
      <div className="grid-3">
        <label>Distance (km)<input name="distanceKm" type="number" min="1" value={form.distanceKm} onChange={change} /></label>
        <label>Average speed (km/h)<input name="avgSpeedKmh" type="number" min="20" max="120" value={form.avgSpeedKmh} onChange={change} /></label>
        <label>Days<input name="days" type="number" min="1" max="14" value={form.days} onChange={change} /></label>
      </div>
      <p className="muted small">Check the distance on Google Maps. Travel hours are calculated for you.</p>
      <label>Season<input name="season" value={form.season} onChange={change} /></label>
      <label>Notes<textarea name="notes" rows="2" value={form.notes} onChange={change} /></label>

      <fieldset>
        <legend>Places on this trip ({placeIds.length} selected)</legend>
        {sorted.length === 0 && <p className="muted small">You have no places yet. Go to Explore and load the starter places first.</p>}
        <div className="checklist">
          {sorted.map((p) => (
            <label className="check" key={p._id}>
              <input type="checkbox" checked={placeIds.includes(p._id)} onChange={() => toggle(p._id)} />
              {p.name} <span className="muted small">({p.category})</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="row">
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save trip'}</button>
        <button type="button" className="btn btn-light" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
