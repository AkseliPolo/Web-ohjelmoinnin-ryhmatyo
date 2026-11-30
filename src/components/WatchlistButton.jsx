import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api'
import { useAuth } from '../context/AuthContext'
import './watchlist.css'

function WatchlistButton({ movieId }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [lists, setLists] = useState([])
  const [listIds, setListIds] = useState([])
  const [newName, setNewName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const wrapRef = useRef(null)

  const load = useCallback(async () => {
    const [allLists, status] = await Promise.all([
      apiFetch('/api/watchlist/lists'),
      apiFetch(`/api/watchlist/${movieId}`),
    ])
    setLists(allLists)
    setListIds(status.listIds.map(String))
  }, [movieId])

  useEffect(() => {
    if (!user) return
    load().catch((err) => setError(err.message))
  }, [user, load])

  useEffect(() => {
    if (!open) return
    const onClick = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const run = async (action) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const toggle = (list) =>
    run(async () => {
      const id = String(list.id)
      if (listIds.includes(id)) {
        await apiFetch(`/api/watchlist/${movieId}?list=${id}`, { method: 'DELETE' })
        setListIds(listIds.filter((x) => x !== id))
      } else {
        await apiFetch(`/api/watchlist/${movieId}`, {
          method: 'POST',
          body: JSON.stringify({ listId: id }),
        })
        setListIds([...listIds, id])
      }
    })

  const handleCreate = (event) => {
    event.preventDefault()
    const name = newName.trim()
    if (!name) return
    run(async () => {
      const list = await apiFetch('/api/watchlist/lists', {
        method: 'POST',
        body: JSON.stringify({ name }),
      })
      await apiFetch(`/api/watchlist/${movieId}`, {
        method: 'POST',
        body: JSON.stringify({ listId: list.id }),
      })
      setNewName('')
      await load()
    })
  }

  if (!user) {
    return (
      <Link className="btn btn-outline-light watchlist-toggle" to="/login">
        + Lisää katselulistalle
      </Link>
    )
  }

  const inAny = listIds.length > 0

  return (
    <div className="watchlist-toggle-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`btn watchlist-toggle${inAny ? ' is-on' : ''}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {inAny ? '✓ Katselulistalla' : '+ Lisää katselulistalle'}
      </button>

      {open && (
        <div className="watchlist-menu">
          <p className="watchlist-menu-title">Lisää listalle</p>

          {lists.map((list) => {
            const on = listIds.includes(String(list.id))
            return (
              <button
                key={list.id}
                type="button"
                className={`watchlist-menu-item${on ? ' is-on' : ''}`}
                aria-pressed={on}
                disabled={busy}
                onClick={() => toggle(list)}
              >
                <span className="watchlist-menu-check">{on ? '✓' : ''}</span>
                {list.name}
              </button>
            )
          })}

          <form className="watchlist-menu-new" onSubmit={handleCreate}>
            <input
              className="form-control form-control-sm"
              type="text"
              maxLength={50}
              placeholder="Uusi lista"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
            />
            <button className="btn btn-sm btn-outline-light" type="submit" disabled={busy}>
              Luo
            </button>
          </form>
        </div>
      )}

      {error && <small className="text-danger d-block mt-1" role="alert">{error}</small>}
    </div>
  )
}

export default WatchlistButton