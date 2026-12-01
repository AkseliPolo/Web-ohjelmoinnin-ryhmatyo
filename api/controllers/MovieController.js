import {
  discoverMovies,
  getFeaturedMovies,
  getGenres,
  getLatestMovies,
  getMovieAvailability,
  getMovieDetails,
  getPopularMovies,
  getPopularPeople,
  getRecommendations,
  searchMovies,
  searchPeople
} from '../services/tmdb.js'
import { httpError } from '../services/httpHelpers.js'

const badRequest = (message) => httpError(400, message)

const parseMovieId = (value) => {
  if (!/^[1-9]\d*$/.test(value)) throw badRequest('Elokuvan tunniste on virheellinen')
  return value
}

const isMissing = (value) => value === undefined || value === ''

const isIntBetween = (value, min, max) =>
  Number.isInteger(value) && value >= min && value <= max

const parseOptionalInt = (value, min, max, message) => {
  if (isMissing(value)) return undefined
  const number = Number(value)
  if (!isIntBetween(number, min, max)) throw badRequest(message)
  return number
}

const parsePage = (value = 1) => {
  const page = Number(value)
  if (!isIntBetween(page, 1, 500)) throw badRequest('Sivunumero on virheellinen')
  return page
}

const parseYear = (value) =>
  parseOptionalInt(value, 1900, new Date().getFullYear() + 1, 'Vuosi on virheellinen')

const parseGenre = (value) =>
  parseOptionalInt(value, 1, 1000000, 'Genre on virheellinen')

const parsePerson = (value) =>
  parseOptionalInt(value, 1, 100000000, 'Henkilön tunniste on virheellinen')

const parseMinRating = (value) =>
  parseOptionalInt(value, 1, 9, 'Vähimmäisarvosanan pitää olla 1–9')

const parseYearRange = (from, to) => {
  const yearFrom = parseYear(from)
  const yearTo = parseYear(to)
  if (yearFrom && yearTo && yearFrom > yearTo) {
    throw badRequest('Alkuvuosi ei voi olla loppuvuotta myöhäisempi')
  }
  return { yearFrom, yearTo }
}

const parseSort = (value = 'newest') => {
  if (value !== 'newest' && value !== 'oldest') {
    throw badRequest('Järjestys on virheellinen, käytä newest tai oldest')
  }
  return value
}

const search = async (req, res, next) => {
  try {
    const query = (req.query.q || '').trim()
    if (!query) throw badRequest('Hakusana puuttuu')
    const page = parsePage(req.query.page)
    const year = parseYear(req.query.year)
    res.status(200).json(await searchMovies(query, page, year))
  } catch (error) {
    next(error)
  }
}

const discover = async (req, res, next) => {
  try {
    const options = {
      genre: parseGenre(req.query.genre),
      year: parseYear(req.query.year),
      ...parseYearRange(req.query.yearFrom, req.query.yearTo),
      cast: parsePerson(req.query.cast),
      crew: parsePerson(req.query.crew),
      minRating: parseMinRating(req.query.minRating),
      sort: parseSort(req.query.sort),
      page: parsePage(req.query.page)
    }
    res.status(200).json(await discoverMovies(options))
  } catch (error) {
    next(error)
  }
}

const people = async (req, res, next) => {
  try {
    const query = (req.query.q || '').trim()
    if (!query) throw badRequest('Hakusana puuttuu')
    res.status(200).json(await searchPeople(query))
  } catch (error) {
    next(error)
  }
}

const genres = async (req, res, next) => {
  try {
    res.status(200).json(await getGenres())
  } catch (error) {
    next(error)
  }
}

const getMovie = async (req, res, next) => {
  try {
    res.status(200).json(await getMovieDetails(parseMovieId(req.params.id)))
  } catch (error) {
    next(error)
  }
}

const recommendations = async (req, res, next) => {
  try {
    res.status(200).json(await getRecommendations(parseMovieId(req.params.id)))
  } catch (error) {
    next(error)
  }
}

const availability = async (req, res, next) => {
  try {
    res.status(200).json(await getMovieAvailability(parseMovieId(req.params.id)))
  } catch (error) {
    next(error)
  }
}

const featured = async (req, res, next) => {
  try {
    res.status(200).json(await getFeaturedMovies(5))
  } catch (error) {
    next(error)
  }
}

const popularMovies = async (req, res, next) => {
  try {
    res.status(200).json(await getPopularMovies())
  } catch (error) {
    next(error)
  }
}

const latestMovies = async (req, res, next) => {
  try {
    res.status(200).json(await getLatestMovies())
  } catch (error) {
    next(error)
  }
}

const popularPeople = async (req, res, next) => {
  try {
    res.status(200).json(await getPopularPeople())
  } catch (error) {
    next(error)
  }
}

export { availability, search, discover, genres, getMovie, featured, people, recommendations, popularMovies, latestMovies, popularPeople }