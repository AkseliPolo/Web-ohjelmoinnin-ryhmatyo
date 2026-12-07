import { Link } from 'react-router-dom'
import './footer.css'
 
function Footer() {
  return (
    <footer className="footer-custom" data-bs-theme="dark">
      <div>
        <span className="footer-title">Elokuva nettisivu</span>
      </div>
 
      <nav className="footer-links" aria-label="Alatunniste">
        <Link to="/">Etusivu</Link>
        <Link to="/browse">Selaa elokuvia</Link>
        <Link to="/groups">Ryhmät</Link>
      </nav>
 
      <div className="footer-bottom">
        <span>© 2026 Elokuva nettisivu. Kaikki oikeudet pidätetään.</span>
        <span>
          Elokuvatiedot: TMDB. Tämä sivu käyttää TMDB:n rajapintaa, mutta TMDB ei ole
          hyväksynyt tai sertifioinut sitä.
        </span>
      </div>
    </footer>
  )
}
 
export default Footer