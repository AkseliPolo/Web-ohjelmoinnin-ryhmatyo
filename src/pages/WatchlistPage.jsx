import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useWatchlist, itemMovieId } from '../components/useWatchlist'
import WatchlistCard from '../components/WatchlistCard'
import WatchlistShare from '../components/WatchlistShare'
import '../components/watchlist.css'

const SUGGESTIONS = [
  'Toiminta', 'Seikkailu', 'Animaatio', 'Anime', 'Komedia', 'Rikos',
  'Dokumentti', 'Draama', 'Perhe', 'Fantasia', 'Historia', 'Kauhu',
  'Musiikki', 'Mysteeri', 'Romantiikka', 'Scifi', 'Jännitys', 'Sota', 'Western'
]

function WatchlistPage() {
  const {
    user,
    items,
    lists,
    activeList,
    selectList,
    loading,
    busy,
    error,
    remove,
    createList,
    renameList,
    deleteList
  } = useWatchlist()
  const [newName, setNewName] = useState('')
  const [focused, setFocused] = useState(false)

  if (!user) {
    return (
      <div>
        <h1 className="h4 mb-3">Katselulista</h1>
        <p>Kirjaudu sisään nähdäksesi katselulistasi.</p>
        <Link className="btn btn-outline-light" to="/login">Kirjaudu sisään</Link>
      </div>
    )
  }

  const current = lists.find((list) => String(list.id) === activeList)

  const existing = lists.map((list) => list.name.toLowerCase())
  const typed = newName.trim().toLowerCase()
  const suggestions = SUGGESTIONS.filter(
    (name) => !existing.includes(name.toLowerCase()) && name.toLowerCase().includes(typed)
  )

  const addNamed = async (name) => {
    if (await createList(name)) setNewName('')
  }

  const handleCreate = (event) => {
    event.preventDefault()
    const name = newName.trim()
    if (name) addNamed(name)
  }

  const handleRename = () => {
    const name = window.prompt('Listan uusi nimi', current.name)
    if (name && name.trim() && name.trim() !== current.name) {
      renameList(current.id, name.trim())
    }
  }

  const handleDelete = () => {
    if (window.confirm(`Poistetaanko lista "${current.name}"? Elokuvat poistuvat tältä listalta.`)) {
      deleteList(current.id)
    }
  }

  return (
    <div>
      <h1 className="h4 mb-4">
        {current ? current.name : 'Katselulista'}{' '}
        {items.length > 0 && <span className="text-secondary">({items.length})</span>}
      </h1>

      <div className="watchlist-tabs">
        <button
          type="button"
          className={`watchlist-tab${activeList === null ? ' is-active' : ''}`}
          onClick={() => selectList(null)}
        >
          Kaikki
        </button>
        {lists.map((list) => (
          <button
            key={list.id}
            type="button"
            className={`watchlist-tab${String(list.id) === activeList ? ' is-active' : ''}`}
            onClick={() => selectList(String(list.id))}
          >
            {list.name} <span className="text-secondary">({list.item_count})</span>
          </button>
        ))}
      </div>

      <div className="watchlist-tools">
        <form className="watchlist-new" onSubmit={handleCreate}>
          <input
            className="form-control form-control-sm"
            type="text"
            maxLength={50}
            placeholder="Uusi lista"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
          <button className="btn btn-sm btn-outline-light" type="submit" disabled={busy}>
            Luo
          </button>
        </form>

        {current && (
          <div className="watchlist-manage">
            <button className="btn btn-sm btn-outline-light" type="button" onClick={handleRename} disabled={busy}>
              Nimeä uudelleen
            </button>
            <button className="btn btn-sm btn-outline-danger" type="button" onClick={handleDelete} disabled={busy}>
              Poista lista
            </button>
          </div>
        )}
      </div>

      {focused && suggestions.length > 0 && (
        <div className="watchlist-suggestions">
          {suggestions.map((name) => (
            <button
              key={name}
              type="button"
              className="watchlist-suggestion"
              disabled={busy}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => addNamed(name)}
            >
              + {name}
            </button>
          ))}
        </div>
      )}

      <WatchlistShare />

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {loading && <p>Ladataan...</p>}

      {!loading && !error && items.length === 0 && (
        <p>
          {current ? 'Tämä lista on tyhjä. ' : 'Katselulistasi on tyhjä. '}
          <Link to="/browse">Selaa elokuvia</Link> ja lisää ensimmäinen.
        </p>
      )}

      <div className="watchlist-grid">
        {items.map((item) => (
          <WatchlistCard
            key={itemMovieId(item)}
            movieId={itemMovieId(item)}
            onRemove={remove}
            disabled={busy}
          />
        ))}
      </div>
    </div>
  )
}

export default WatchlistPage