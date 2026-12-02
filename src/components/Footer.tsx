import { Link } from 'react-router-dom';
import { Logo } from './Nav';
import { useStore } from '../lib/store';

export default function Footer() {
  const user = useStore((s) => s.user);
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Logo />
          <p className="muted footer-note">
            Movie and live show tickets for Delhi, with a 3D view from every seat before you book.
          </p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <div>
            <h2>Watch</h2>
            <Link to="/">Movies</Link>
            <Link to="/events">Live Shows</Link>
            <Link to="/cinemas">Cinemas</Link>
          </div>
          <div>
            <h2>Account</h2>
            {user ? (
              <>
                <Link to="/bookings">My Tickets</Link>
                <Link to="/account">Account</Link>
              </>
            ) : (
              <>
                <Link to="/login">Sign In</Link>
                <Link to="/signup">Create Account</Link>
              </>
            )}
          </div>
          <div>
            <h2>Support</h2>
            <Link to="/help">Help &amp; FAQ</Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/help#terms">Terms</Link>
            <Link to="/help#privacy">Privacy</Link>
            <Link to="/credits">Photo Credits</Link>

          </div>
        </nav>
      </div>
      <div className="container footer-base footer-colophon">
        <span>© {new Date().getFullYear()} SightLine</span>
        <Link to="/help#terms">Booking information</Link>
      </div>
    </footer>
  );
}
