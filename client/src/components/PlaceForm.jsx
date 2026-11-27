// Form to add or edit a place
import { useState } from 'react'
import { api } from '../api.js'

const CATEGORY_OPTIONS = [
  ['sea', 'Sea / beach'], ['nature', 'Nature'], ['heritage', 'Heritage'],
  ['village', 'Village / town'], ['person', 'Famous person'], ['stay', 'Stay / hotel'],
]

export default function PlaceForm({ place, onSaved, onCancel }) {
  const editing = Boolean(place && place._id)
  const [form, setForm] = useState({
    name: place?.name || '', category: place?.category || 'sea', division: place?.division || '',
    district: place?.district || '', route: place?.route || '', routeOrder: place?.routeOrder ?? '',
    knownFor: place?.knownFor || '', bestSeason: place?.bestSeason || '', riskLevel: place?.riskLevel || 'Medium',
    safetyNote: place?.safetyNote || '', mapQuery: place?.mapQuery || '', verified: place?.verified || false,
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const change = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (form.name.trim().length < 2) return setError('Place name must be at least 2 characters')
    setSaving(true)
    try {
      const data = await api(editing ? `/api/places/${place._id}` : '/api/places', {
        method: editing ? 'PUT' : 'POST',
        body: form,
      })
      onSaved(data.place)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit place' : 'Add a place'}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <label>Name<input name="name" value={form.name} onChange={change} /></label>
      <div className="grid-2">
        <label>Category
          <select name="category" value={form.category} onChange={change}>
            {CATEGORY_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label>Risk level (your suggestion)
          <select name="riskLevel" value={form.riskLevel} onChange={change}>
            <option>Medium</option><option>High</option>
          </select>
        </label>
      </div>
      <div className="grid-2">
        <label>Division<input name="division" value={form.division} onChange={change} /></label>
        <label>District<input name="district" value={form.district} onChange={change} /></label>
      </div>
      <div className="grid-2">
        <label>Route name (for example coastal)<input name="route" value={form.route} onChange={change} /></label>
        <label>Stop number on the route<input name="routeOrder" type="number" min="1" max="99" value={form.routeOrder} onChange={change} /></label>
      </div>
      <label>Known for<textarea name="knownFor" rows="2" value={form.knownFor} onChange={change} /></label>
      <div className="grid-2">
        <label>Best season<input name="bestSeason" value={form.bestSeason} onChange={change} /></label>
        <label>Map search text<input name="mapQuery" value={form.mapQuery} onChange={change} /></label>
      </div>
      <label>Safety note<textarea name="safetyNote" rows="2" value={form.safetyNote} onChange={change} /></label>
      <label className="check"><input name="verified" type="checkbox" checked={form.verified} onChange={change} />
        I checked this place on a trusted source</label>
      <div className="row">
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save place'}</button>
        <button type="button" className="btn btn-light" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
