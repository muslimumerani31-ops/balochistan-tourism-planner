// One page used for both Log in and Sign up
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup'
  const { user, saveSession } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    // Quick checks in the browser (the server checks again)
    if (isSignup && form.name.trim().length < 2) return setError('Please enter your name')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Please enter a valid email')
    if (form.password.length < 6) return setError('Password must be at least 6 characters')

    setLoading(true)
    try {
      const data = await api(isSignup ? '/api/auth/signup' : '/api/auth/login', {
        method: 'POST',
        body: isSignup ? form : { email: form.email, password: form.password },
      })
      saveSession(data.token, data.user)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">BALOCHISTAN</p>
          <h1>Plan a safer trip to Balochistan</h1>
          <p>Find sea, nature and heritage places in order, save your trips, and get an AI trip plan with safety advice.</p>
        </div>
      </section>
      <main className="container narrow">
        <form className="card form" onSubmit={submit} noValidate>
          <h2>{isSignup ? 'Create your account' : 'Log in'}</h2>
          {error && <p className="error" role="alert">{error}</p>}
          {isSignup && (
            <label>Name
              <input name="name" value={form.name} onChange={change} autoComplete="name" />
            </label>
          )}
          <label>Email
            <input name="email" type="email" value={form.email} onChange={change} autoComplete="email" />
          </label>
          <label>Password
            <input name="password" type="password" value={form.password} onChange={change}
              autoComplete={isSignup ? 'new-password' : 'current-password'} />
          </label>
          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : isSignup ? 'Sign up' : 'Log in'}
          </button>
          <p className="muted center">
            {isSignup ? 'Already have an account? ' : 'New here? '}
            <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Log in' : 'Create an account'}</Link>
          </p>
        </form>
      </main>
    </>
  )
}
