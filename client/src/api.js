// One helper that talks to our backend. Every page uses it.
const API = import.meta.env.VITE_API_URL // set in client/.env

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token')
  let res
  try {
    res = await fetch(API + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}), // send the JWT
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. Check your internet and try again.')
  }

  let data = {}
  try {
    data = await res.json()
  } catch {
    /* the response had no JSON */
  }

  if (!res.ok) {
    // An old or expired token: clear it and go to the login page
    if (res.status === 401 && token) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    throw new Error(data.error || 'Something went wrong')
  }
  return data
}
