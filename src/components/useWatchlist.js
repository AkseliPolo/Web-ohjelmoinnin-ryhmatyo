import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiFetch } from '../api'

const errorText = (err) =>
  err.status === 401 ? 'Kirjautuminen on vanhentunut, kirjaudu uudelleen sisään.' : err.message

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
    const itemsPath = activeList ? `/api/watchlist?list=${activeList}` : '/api/watchlist'
    return Promise.all([apiFetch(itemsPath), apiFetch('/api/watchlist/lists')])
      .then(([itemData, listData]) => {
        setItems(itemData)
        setLists(listData)
        setError('')
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false))
  }, [user, activeList])

  useEffect(() => {
    load()
  }, [load])

  const run = async (action) => {
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch (err) {
      setError(errorText(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  const remove = (movieId) =>
    run(async () => {
      const query = activeList ? `?list=${activeList}` : ''
      await apiFetch(`/api/watchlist/${movieId}${query}`, { method: 'DELETE' })
      await load()
    })

  const createList = (name) =>
    run(async () => {
      const list = await apiFetch('/api/watchlist/lists', {
        method: 'POST',
        body: JSON.stringify({ name })
      })
      setActiveList(String(list.id))
    })

  const renameList = (listId, name) =>
    run(async () => {
      await apiFetch(`/api/watchlist/lists/${listId}`, {
        method: 'PATCH',
        body: JSON.stringify({ name })
      })
      await load()
    })

  const deleteList = (listId) =>
    run(async () => {
      await apiFetch(`/api/watchlist/lists/${listId}`, { method: 'DELETE' })
      if (activeList === String(listId)) setActiveList(null)
      else await load()
    })

  return {
    user,
    items,
    lists,
    activeList,
    selectList: setActiveList,
    loading,
    busy,
    error,
    remove,
    createList,
    renameList,
    deleteList
  }
}