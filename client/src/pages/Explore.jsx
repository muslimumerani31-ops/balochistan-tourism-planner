// Explore: list of places with search, filter and full CRUD
import { useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'
import Advisory from '../components/Advisory.jsx'
import PlaceForm from '../components/PlaceForm.jsx'

const FILTERS = [
  ['all', 'All'], ['sea', 'Sea'], ['nature', 'Nature'], ['heritage', 'Heritage'],
  ['village', 'Villages'], ['person', 'People'], ['stay', 'Stays'],
]

export default function Explore() {
  const [places, setPlaces] = useState([])
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState(null) // null = form closed, {} = new place, place = edit

  async function load() {
    try {
      const data = await api('/api/places')
      setPlaces(data.places)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  async function loadStarter() {
    setError(''); setMessage('')
    try {
      const data = await api('/api/places/seed', { method: 'POST' })
      setMessage(data.added ? `Added ${data.added} starter places.` : 'All starter places are already added.')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(place) {
    if (!window.confirm(`Delete "${place.name}"?`)) return
    setError(''); setMessage('')
    try {
      await api(`/api/places/${place._id}`, { method: 'DELETE' })
      setPlaces(places.filter((p) => p._id !== place._id))
      setMessage('Place deleted.')
    } catch (err) {
      setError(err.message)
    }
  }

  function saved() {
    setEditing(null)
    setMessage('Place saved.')
    load()
  }

  // Apply the category filter and search, then sort by route and stop number
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return places
      .filter((p) => (filter === 'all' || p.category === filter))
      .filter((p) => !q || `${p.name} ${p.district} ${p.division} ${p.knownFor}`.toLowerCase().includes(q))
      .sort((a, b) => (a.route || 'zz').localeCompare(b.route || 'zz') || (a.routeOrder ?? 99) - (b.routeOrder ?? 99) || a.name.localeCompare(b.name))
  }, [places, filter, search])

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">EXPLORE</p>
          <h1>Discover Balochistan</h1>
          <p>Sea, nature, heritage, villages, famous people and stays, shown in the order you travel.</p>
        </div>
      </section>
      <main className="container">
        <Advisory />
        {message && <p className="success" role="status">{message}</p>}
        {error && <p className="error" role="alert">{error}</p>}

        {editing ? (
          <PlaceForm place={editing} onSaved={saved} onCancel={() => setEditing(null)} />
        ) : (
          <>
            <div className="toolbar">
              <label className="search">Search places
                <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try Kund Malir or Ziarat" />
              </label>
              <div className="row">
                <button className="btn btn-primary" onClick={() => setEditing({})}>Add place</button>
                <button className="btn btn-light" onClick={loadStarter}>Load starter places</button>
              </div>
            </div>
            <div className="chips" role="tablist">
              {FILTERS.map(([value, label]) => (
                <button key={value} className={'chip' + (filter === value ? ' chip-on' : '')} onClick={() => setFilter(value)}>{label}</button>
              ))}
            </div>

            {loading && <p className="muted">Loading places...</p>}
            {!loading && shown.length === 0 && (
              <p className="card muted">No places yet. Press "Load starter places" to add Balochistan places, or add your own.</p>
            )}
            <div className="cards">
              {shown.map((p) => (
                <article className="card place" key={p._id}>
                  <div className="row between">
                    <span className="tag">{p.category}</span>
                    {p.route === 'coastal' && p.routeOrder && <span className="tag tag-sea">Coast stop {p.routeOrder}</span>}
                  </div>
                  <h3>{p.name}</h3>
                  <p className="muted small">{[p.district, p.division && p.division + ' Division'].filter(Boolean).join(' · ')}</p>
                  {p.knownFor && <p>{p.knownFor}</p>}
                  {p.bestSeason && <p className="small"><strong>Best season:</strong> {p.bestSeason}</p>}
                  {p.category !== 'person' && p.category !== 'stay' && (
                    <p className={'risk risk-' + p.riskLevel.toLowerCase()}>Risk: {p.riskLevel} (suggestion)</p>
                  )}
                  {p.safetyNote && <p className="small"><strong>Safety:</strong> {p.safetyNote}</p>}
                  <p className="small">{p.verified ? 'Checked by you' : 'Not checked yet. Verify before sharing.'}</p>
                  <div className="row">
                    <a className="btn btn-light" target="_blank" rel="noreferrer"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapQuery || p.name)}`}>Open in Maps</a>
                    <button className="btn btn-light" onClick={() => setEditing(p)}>Edit</button>
                    <button className="btn btn-danger" onClick={() => remove(p)}>Delete</button>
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
