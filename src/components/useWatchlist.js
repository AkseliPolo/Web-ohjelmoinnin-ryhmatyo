import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiFetch } from '../api'

const PATHS = {
  list: (listId) => (listId ? `/api/watchlist?list=${listId}` : '/api/watchlist'),
  item: (movieId, listId) =>
    listId ? `/api/watchlist/${movieId}?list=${listId}` : `/api/watchlist/${movieId}`,
  lists: '/api/watchlist/lists',
  listById: (listId) => `/api/watchlist/lists/${listId}`
}

const errorText = (err) =>
  err.status === 401 ? 'Kirjautuminen on vanhentunut, kirjaudu uudelleen sisään.' : err.message

export const itemMovieId = (item) =>
  String(item.tmdb_id ?? item.tmdbId ?? item.movie_id ?? item.movieId)

export function useWatchlist() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [lists, setLists] = useState([])
  const [activeList, setActiveList] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    if (!user) return Promise.resolve()
    return Promise.all([apiFetch(PATHS.list(activeList)), apiFetch(PATHS.lists)])
      .then(([itemData, listData]) => {
        setItems(Array.isArray(itemData) ? itemData : [])
        setLists(Array.isArray(listData) ? listData : [])
        setError('')
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false))
  }, [user, activeList])

  useEffect(() => {
    load()
  }, [load])

  const change = async (request) => {
    setBusy(true)
    setError('')
    try {
      await request()
      await load()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const add = (movieId) =>
    change(() =>
      apiFetch(PATHS.item(movieId), {
        method: 'POST',
        body: JSON.stringify(activeList ? { listId: activeList } : {})
      })
    )

  const remove = (movieId) =>
    change(() => apiFetch(PATHS.item(movieId, activeList), { method: 'DELETE' }))

  const createList = async (name) => {
    setBusy(true)
    setError('')
    try {
      const list = await apiFetch(PATHS.lists, {
        method: 'POST',
        body: JSON.stringify({ name })
      })
      setActiveList(String(list.id))
      return true
    } catch (err) {
      setError(errorText(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  const renameList = (listId, name) =>
    change(() =>
      apiFetch(PATHS.listById(listId), {
        method: 'PATCH',
        body: JSON.stringify({ name })
      })
    )

  const deleteList = async (listId) => {
    setBusy(true)
    setError('')
    try {
      await apiFetch(PATHS.listById(listId), { method: 'DELETE' })
      if (activeList === String(listId)) setActiveList(null)
      else await load()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const list = user ? items : []
  const has = (movieId) => list.some((item) => itemMovieId(item) === String(movieId))

  return {
    user,
    items: list,
    lists: user ? lists : [],
    activeList,
    selectList: setActiveList,
    loading: Boolean(user) && loading,
    busy,
    error,
    has,
    add,
    remove,
    createList,
    renameList,
    deleteList
  }
}