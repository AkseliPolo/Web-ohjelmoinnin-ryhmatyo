import { pool } from './db.js'

const DEFAULT_LIST = 'Katselulista'

const getWatchlist = async (userId, listId = null) => {
  const result = await pool.query(
    `SELECT * FROM (
       SELECT DISTINCT ON (m.id)
              m.id, m.tmdb_id, m.title, m.release_year, m.poster_path, wi.added_at
       FROM watchlist_items wi
       JOIN watchlists w ON w.id = wi.watchlist_id
       JOIN movies m ON m.id = wi.movie_id
       WHERE w.user_id = $1 AND ($2::bigint IS NULL OR w.id = $2)
       ORDER BY m.id, wi.added_at DESC
     ) t
     ORDER BY added_at DESC`,
    [userId, listId]
  )
  return result.rows
}

const addToWatchlist = async (userId, listId, movieId) => {
  const result = await pool.query(
    `INSERT INTO watchlist_items (user_id, watchlist_id, movie_id)
     SELECT w.user_id, w.id, $3
     FROM watchlists w
     WHERE w.id = $1 AND w.user_id = $2
     ON CONFLICT (watchlist_id, movie_id)
     DO UPDATE SET added_at = watchlist_items.added_at
     RETURNING user_id, watchlist_id, movie_id, added_at`,
    [listId, userId, movieId]
  )
  return result.rows[0]
}

const removeFromWatchlist = async (userId, tmdbId, listId = null) => {
  const result = await pool.query(
    `DELETE FROM watchlist_items wi
     USING watchlists w, movies m
     WHERE wi.watchlist_id = w.id
       AND wi.movie_id = m.id
       AND w.user_id = $1
       AND m.tmdb_id = $2
       AND ($3::bigint IS NULL OR w.id = $3)`,
    [userId, tmdbId, listId]
  )
  return result.rowCount > 0
}

const getListIdsWithMovie = async (userId, tmdbId) => {
  const result = await pool.query(
    `SELECT w.id
     FROM watchlist_items wi
     JOIN watchlists w ON w.id = wi.watchlist_id
     JOIN movies m ON m.id = wi.movie_id
     WHERE w.user_id = $1 AND m.tmdb_id = $2`,
    [userId, tmdbId]
  )
  return result.rows.map((row) => row.id)
}

const isInWatchlist = async (userId, tmdbId) =>
  (await getListIdsWithMovie(userId, tmdbId)).length > 0

const getLists = async (userId) => {
  const result = await pool.query(
    `SELECT w.id, w.name, w.created_at, COUNT(wi.movie_id)::int AS item_count
     FROM watchlists w
     LEFT JOIN watchlist_items wi ON wi.watchlist_id = w.id
     WHERE w.user_id = $1
     GROUP BY w.id
     ORDER BY w.created_at, w.id`,
    [userId]
  )
  return result.rows
}

const createList = async (userId, name) => {
  const result = await pool.query(
    `INSERT INTO watchlists (user_id, name)
     VALUES ($1, $2)
     RETURNING id, name, created_at`,
    [userId, name]
  )
  return result.rows[0]
}

const renameList = async (id, userId, name) => {
  const result = await pool.query(
    `UPDATE watchlists SET name = $1
     WHERE id = $2 AND user_id = $3
     RETURNING id, name, created_at`,
    [name, id, userId]
  )
  return result.rows[0]
}

const deleteList = async (id, userId) => {
  const result = await pool.query(
    'DELETE FROM watchlists WHERE id = $1 AND user_id = $2',
    [id, userId]
  )
  return result.rowCount > 0
}

const getDefaultListId = async (userId) => {
  const existing = await pool.query(
    'SELECT id FROM watchlists WHERE user_id = $1 ORDER BY created_at, id LIMIT 1',
    [userId]
  )
  if (existing.rows[0]) return existing.rows[0].id
  return (await createList(userId, DEFAULT_LIST)).id
}

export {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  isInWatchlist,
  getListIdsWithMovie,
  getLists,
  createList,
  renameList,
  deleteList,
  getDefaultListId
}