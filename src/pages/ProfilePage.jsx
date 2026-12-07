import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './profile.css'

const API_URL = import.meta.env.VITE_API_URL || ''

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' }
  })
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
   if (!res.ok) {
    const e = data?.error ?? data?.message
    throw new Error(`${path}: ${typeof e === 'string' ? e : e?.message || JSON.stringify(e) || res.status}`)
  }
  return data
}

async function loadWatchlists() {
  const lists = await request('/api/watchlist/lists')
  return Promise.all(
    lists.map(async (list) => ({
      ...list,
      items: await request(`/api/watchlist?list=${list.id}`)
    }))
  )
}

function ReviewRow({ review, onChange, onRemove, onError }) {
  const [editing, setEditing] = useState(false)
  const [rating, setRating] = useState(review.rating)
  const [body, setBody] = useState(review.body || '')

  const save = async () => {
    try {
      const updated = await request(`/api/reviews/${review.id}`, {
        method: 'PUT',
        body: JSON.stringify({ rating, body: body.trim() || null })
      })
      onChange({ ...review, ...updated })
      setEditing(false)
    } catch (err) {
      onError(err.message)
    }
  }

  return (
    <li className="profile-item">
      <Link to={`/movies/${review.tmdb_id}`}>{review.title} ({review.release_year})</Link>
      {editing ? (
        <>
          <select className="form-select mt-2" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}
          </select>
          <textarea className="form-control mt-2" rows="3" value={body} onChange={(e) => setBody(e.target.value)} />
          <button className="btn btn-primary btn-sm mt-2 me-2" onClick={save}>Tallenna</button>
          <button className="btn btn-outline-light btn-sm mt-2" onClick={() => setEditing(false)}>Peruuta</button>
        </>
      ) : (
        <>
          <div className="profile-stars">{'★'.repeat(review.rating)}</div>
          {review.body && <p className="mb-1">{review.body}</p>}
          <button className="btn btn-outline-light btn-sm me-2" onClick={() => setEditing(true)}>Muokkaa</button>
          <button className="btn btn-outline-danger btn-sm" onClick={() => onRemove(review.id)}>Poista</button>
        </>
      )}
    </li>
  )
}

function WatchlistGroup({ list, open, onToggle, onRemoveMovie }) {
  return (
    <li className="profile-item p-0">
      <button
        type="button"
        className="profile-row w-100 bg-transparent border-0 text-start p-3"
        style={{ color: 'inherit' }}
        onClick={onToggle}
        aria-expanded={open}
      >
        <strong>{list.name} ({list.items.length})</strong>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <ul className="profile-list px-3 pb-3 mb-0">
          {list.items.length === 0 && <li className="text-secondary">Ei elokuvia</li>}
          {list.items.map((m) => (
            <li key={m.tmdb_id} className="profile-item profile-row">
              <Link to={`/movies/${m.tmdb_id}`}>{m.title} ({m.release_year})</Link>
              <button
                className="btn btn-outline-danger btn-sm"
                onClick={() => onRemoveMovie(list.id, m.tmdb_id)}
              >Poista</button>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

function ProfilePage() {
  const { user } = useAuth()
  const [reviews, setReviews] = useState([])
  const [groups, setGroups] = useState([])
  const [watchlists, setWatchlists] = useState([])
  const [openList, setOpenList] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    Promise.all([request('/api/reviews/mine'), request('/api/groups/mine'), loadWatchlists()])
      .then(([r, g, w]) => { setReviews(r); setGroups(g); setWatchlists(w) })
      .catch((err) => setError(err.message))
  }, [user])

  if (!user) return <Navigate to="/login" replace />

  // Poistaa kohteen palvelimelta ja päivittää listan
  const remove = async (path, setList, keep, message) => {
    if (message && !window.confirm(message)) return
    try {
      await request(path, { method: 'DELETE' })
      setList((list) => list.filter(keep))
    } catch (err) {
      setError(err.message)
    }
  }

  const removeFromWatchlist = async (listId, tmdbId) => {
    try {
      await request(`/api/watchlist/${tmdbId}?list=${listId}`, { method: 'DELETE' })
      setWatchlists((lists) =>
        lists.map((l) =>
          String(l.id) === String(listId)
            ? { ...l, items: l.items.filter((m) => String(m.tmdb_id) !== String(tmdbId)) }
            : l
        )
      )
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="profile-page">
      <h1>{user.display_name || user.username}</h1>
      <p className="text-secondary">@{user.username} · {user.email}</p>
        <nav className="profile-links">
      <Link to="/browse">Selaa elokuvia</Link>
      <Link to="/groups">Ryhmät</Link>
      <Link to="/watchlist">Katselulista</Link>
      </nav>
      {error && <div className="alert alert-danger">{error}</div>}

      <h2>Omat arvostelut ({reviews.length}) <Link className="profile-more" to="/reviews">Näytä kaikki</Link></h2>
      <ul className="profile-list">
        {reviews.map((r) => (
          <ReviewRow
            key={r.id}
            review={r}
            onChange={(u) => setReviews((l) => l.map((x) => (x.id === u.id ? u : x)))}
            onRemove={(id) => remove(`/api/reviews/${id}`, setReviews, (x) => x.id !== id, 'Poistetaanko arvostelu?')}
            onError={setError}
          />
        ))}
      </ul>

     <h2>Ryhmäjäsenyydet ({groups.length}) <Link className="profile-more" to="/groups">Selaa ryhmiä</Link></h2>
      <ul className="profile-list">
        {groups.map((g) => (
          <li key={g.id} className="profile-item profile-row">
            <Link to={`/groups/${g.id}`}>{g.name}</Link>
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={() => remove(`/api/groups/${g.id}/members/me`, setGroups, (x) => x.id !== g.id, `Poistutaanko ryhmästä "${g.name}"?`)}
            >Poistu</button>
          </li>
        ))}
      </ul>

      <h2>Katselulistat ({watchlists.length}) <Link className="profile-more" to="/watchlist">Avaa listat</Link></h2>
      {watchlists.length === 0 && <p className="text-secondary">Ei katselulistoja.</p>}
      <ul className="profile-list">
        {watchlists.map((list) => (
          <WatchlistGroup
            key={list.id}
            list={list}
            open={String(openList) === String(list.id)}
            onToggle={() => setOpenList((cur) => (String(cur) === String(list.id) ? null : list.id))}
            onRemoveMovie={removeFromWatchlist}
          />
        ))}
      </ul>
    </div>
  )
}

export default ProfilePage