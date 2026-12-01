import { useEffect, useState } from 'react'
import './availability.css'

const API_URL = import.meta.env.VITE_API_URL || ''
const FINNKINO_URL = 'https://www.finnkino.fi/'

const GROUPS = [
  ['stream', 'Suoratoisto'],
  ['free', 'Ilmaiseksi'],
  ['rent', 'Vuokraa'],
  ['buy', 'Osta']
]

const formatDate = (date) => new Date(date).toLocaleDateString('fi-FI')

function TheaterInfo({ theaters }) {
  if (theaters.status === 'now') {
    return (
      <div className="availability-theater">
        <span className="availability-badge">Elokuvateattereissa nyt</span>
        <span className="text-secondary">Ensi-ilta Suomessa {formatDate(theaters.releaseDate)}</span>
        <a href={FINNKINO_URL} target="_blank" rel="noreferrer">Katso näytösajat Finnkinosta</a>
      </div>
    )
  }
  if (theaters.status === 'upcoming') {
    return (
      <div className="availability-theater">
        <span className="availability-badge availability-badge-upcoming">Tulossa teattereihin</span>
        <span className="text-secondary">Ensi-ilta Suomessa {formatDate(theaters.releaseDate)}</span>
      </div>
    )
  }
  return null
}

function ProviderGroup({ label, providers, link }) {
  return (
    <div className="availability-group">
      <span className="availability-label">{label}</span>
      <div className="availability-providers">
        {providers.map((provider) => (
          <a
            key={provider.id}
            href={link}
            target="_blank"
            rel="noreferrer"
            title={provider.name}
            className="availability-provider"
          >
            {provider.logoUrl
              ? <img src={provider.logoUrl} alt={provider.name} />
              : <span>{provider.name}</span>}
          </a>
        ))}
      </div>
    </div>
  )
}

const emptyMessage = (theaterStatus) => (theaterStatus === 'none'
  ? 'Elokuvaa ei löydy teattereista eikä katselupalveluista Suomessa.'
  : 'Ei vielä saatavilla katselupalveluissa.')

function MovieAvailability({ movieId }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    setData(null)
    fetch(`${API_URL}/api/movies/${movieId}/availability`)
      .then((response) => (response.ok ? response.json() : null))
      .then(setData)
      .catch(() => setData(null))
  }, [movieId])

  if (!data) return null

  const { theaters, watch } = data
  const groups = watch ? GROUPS.filter(([key]) => watch[key].length > 0) : []

  return (
    <section className="availability">
      <h2 className="availability-title">Missä katsoa</h2>
      <TheaterInfo theaters={theaters} />
      {groups.map(([key, label]) => (
        <ProviderGroup key={key} label={label} providers={watch[key]} link={watch.link} />
      ))}
      {groups.length === 0
        ? <p className="text-secondary mb-0">{emptyMessage(theaters.status)}</p>
        : <p className="availability-source">Palvelutiedot: JustWatch</p>}
    </section>
  )
}

export default MovieAvailability
