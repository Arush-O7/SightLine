import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Ticket } from 'lucide-react';
import { useStore } from '../lib/store';

function LogoMark() {
  return <img className="logo-mark" src="/brand/sightline-mark-on-dark.svg" width="35" height="35" alt="" />;
}

export function Logo() {
  return (
    <span className="logo" translate="no">
      <LogoMark />
      <span className="logo-word">SightLine</span>
    </span>
  );
}

function MainLinks() {
  return <>
    <NavLink to="/" end>Movies</NavLink>
    <NavLink to="/events">Live Shows</NavLink>
    <NavLink to="/cinemas">Cinemas</NavLink>
    <NavLink to="/help">Help</NavLink>
  </>;
}

export default function Nav() {
  const user = useStore((s) => s.user);
  const ready = useStore((s) => s.authReady);
  const count = useStore((s) => s.bookings?.length ?? 0);
  const { pathname, search } = useLocation();
  const onAuthPage = pathname === '/login' || pathname === '/signup';
  const next = onAuthPage ? '' : `?next=${encodeURIComponent(pathname + search)}`;

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" aria-label="SightLine home">
          <Logo />
        </Link>
        <nav className="nav-links" aria-label="Main">
          <MainLinks />
          {user ? (
            <>
              {user.role === 'admin' ? (
                <NavLink to="/admin" className="nav-admin">
                  Admin
                </NavLink>
              ) : null}
              <NavLink to="/bookings" className="nav-tickets">
                <Ticket size={16} />
                <span>My Tickets</span>
                {count > 0 ? <b>{count}</b> : null}
              </NavLink>
              <NavLink to="/account" className="nav-avatar" aria-label={`Account: ${user.name}`} title={user.name}>
                {user.name.trim().charAt(0).toUpperCase()}
              </NavLink>
            </>
          ) : ready ? (
            <Link to={`/login${next}`} className="nav-tickets">
              Sign In
            </Link>
          ) : null}
          <button type="button" className="mobile-menu-button" popoverTarget="mobile-menu" aria-label="Open navigation"><Menu size={21} /></button>
        </nav>
        <div popover="auto" id="mobile-menu" onClick={e => {
          if (e.target instanceof Element && e.target.closest('a')) e.currentTarget.hidePopover();
        }}>
          <nav aria-label="Mobile navigation">
            <MainLinks />
            {user && <NavLink to="/account">Account</NavLink>}
            {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          </nav>
        </div>
      </div>
    </header>
  );
}
