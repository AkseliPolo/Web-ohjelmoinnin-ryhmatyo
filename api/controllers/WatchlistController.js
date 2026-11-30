import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  getListIdsWithMovie,
  getLists,
  createList,
  renameList,
  deleteList,
  getDefaultListId
} from '../models/Watchlist.js'
import { ensureMovie } from '../services/movieCache.js'

const httpError = (status, message) => {
  const error = new Error(message)
  error.status = status
  return error
}

const parseId = (value) => {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) throw httpError(400, 'Virheellinen id')
  return id
}

const optionalId = (value) =>
  value === undefined || value === '' || value === null ? null : parseId(value)

const parseName = (value) => {
  const name = typeof value === 'string' ? value.trim() : ''
  if (name.length < 1 || name.length > 50) {
    throw httpError(400, 'Listan nimen pitää olla 1–50 merkkiä')
  }
  return name
}

const mapDuplicate = (err) =>
  err.code === '23505' ? httpError(409, 'Sinulla on jo tämän niminen lista') : err

const getMyWatchlist = async (req, res, next) => {
  try {
    const listId = optionalId(req.query.list)
    res.status(200).json(await getWatchlist(req.user.id, listId))
  } catch (err) {
    next(err)
  }
}

const checkWatchlist = async (req, res, next) => {
  try {
    const listIds = await getListIdsWithMovie(req.user.id, parseId(req.params.tmdbId))
    res.status(200).json({ inWatchlist: listIds.length > 0, listIds })
  } catch (err) {
    next(err)
  }
}

const addMovie = async (req, res, next) => {
  try {
    const tmdbId = parseId(req.params.tmdbId)
    const listId = optionalId(req.body?.listId) ?? (await getDefaultListId(req.user.id))
    const movieId = await ensureMovie(tmdbId)
    const item = await addToWatchlist(req.user.id, listId, movieId)
    if (!item) throw httpError(404, 'Listaa ei löytynyt')
    res.status(201).json({ ...item, tmdb_id: tmdbId })
  } catch (err) {
    next(err)
  }
}

const removeMovie = async (req, res, next) => {
  try {
    const listId = optionalId(req.query.list)
    const removed = await removeFromWatchlist(req.user.id, parseId(req.params.tmdbId), listId)
    if (!removed) throw httpError(404, 'Elokuva ei ole katselulistallasi')
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}

const getMyLists = async (req, res, next) => {
  try {
    res.status(200).json(await getLists(req.user.id))
  } catch (err) {
    next(err)
  }
}

const addList = async (req, res, next) => {
  try {
    const list = await createList(req.user.id, parseName(req.body?.name))
    res.status(201).json(list)
  } catch (err) {
    next(mapDuplicate(err))
  }
}

const editList = async (req, res, next) => {
  try {
    const list = await renameList(parseId(req.params.listId), req.user.id, parseName(req.body?.name))
    if (!list) throw httpError(404, 'Listaa ei löytynyt')
    res.status(200).json(list)
  } catch (err) {
    next(mapDuplicate(err))
  }
}

const removeList = async (req, res, next) => {
  try {
    const deleted = await deleteList(parseId(req.params.listId), req.user.id)
    if (!deleted) throw httpError(404, 'Listaa ei löytynyt')
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}

export {
  getMyWatchlist,
  checkWatchlist,
  addMovie,
  removeMovie,
  getMyLists,
  addList,
  editList,
  removeList
}