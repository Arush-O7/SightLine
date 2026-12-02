import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Box, MapPin, Search, Ticket } from 'lucide-react';
import { Backdrop, Poster } from '../components/Art';
import EventCard from '../components/EventCard';
import MovieCard from '../components/MovieCard';
import ResumeBooking from '../components/ResumeBooking';
import { CINEMAS } from '../data/cinemas';
import { sized } from '../data/photos';
import { EVENTS, MOVIES, languages, dayKey, formatDate, formatTime, showsFor, upcomingDays, venueOf, type Show } from '../data/movies';
import RowComparison from '../components/RowComparison';
import SeatPreview from '../components/SeatPreview';
import { useTitle } from '../lib/useTitle';

/** The soonest bookable show of a movie in a given hall model, anywhere in the city. */
function nextShowIn(movieId: string, hallId: string): Show | null {
  const movie = MOVIES.find((m) => m.id === movieId)!;
  const soon = Date.now() + 10 * 60 * 1000;
  for (const day of upcomingDays(4)) {
    const hit = showsFor(movie, day.key)
      .filter((g) => g.hallId === hallId)
      .flatMap((g) => g.shows)
      .sort((a, b) => a.start.getTime() - b.start.getTime())
      .find((s) => s.start.getTime() > soon);
    if (hit) return hit;
  }
  return null;
}

const STEPS = [
  {
    title: 'Pick a show',
    body: 'Choose a movie or a live show, then a cinema, a day and a time. Every auditorium’s format and starting price is shown.',
    img: '/home/step-pick.jpg',
    alt: 'Showtimes for a movie, grouped by cinema and auditorium, with a strip of days and format filters',
  },
  {
    title: 'Sit in any seat',
    body: 'Booking opens in 3D. Tap a seat to see the screen from it, compare two seats side by side, or let SightLine pick seats together.',
    img: '/home/step-sit.jpg',
    alt: 'The booking page: the view from seat M11 in 3D beside the seat map, with its view score of 100',
  },
  {
    title: 'Book and keep the view',
    body: 'Try checkout with a test UPI ID or card. Your ticket carries a QR code and a picture of the view from the seat you chose.',
    img: '/home/step-book.jpg',
    alt: 'A ticket with the movie poster, date, cinema, seat M11 and a QR code',
  },
];

export default function Home() {
  useTitle();
  const [params, setParams] = useSearchParams();
  const lang = params.get('lang') && languages().includes(params.get('lang')!) ? params.get('lang')! : 'All';
  const query = params.get('q') ?? '';
  const update = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  const moviesRef = useRef<HTMLElement>(null);
  const section = params.get('section');
  useEffect(() => {
    if (section === 'movies') requestAnimationFrame(() => moviesRef.current?.scrollIntoView({ block: 'start' }));
  }, [section]);

  const today = dayKey();
  const featured = MOVIES[0];
  const heroShow = useMemo(() => featured ? nextShowIn(featured.id, 'h2') : null, [featured]);
  const heroVenue = heroShow ? venueOf(heroShow) : null;
  const [preview, setPreview] = useState<number | null>(null);

  const [stepIndex, setStepIndex] = useState(0);

  const cinemaCount = (movieId: string) => new Set(showsFor(MOVIES.find((x) => x.id === movieId)!, today).map((g) => g.cinemaId)).size;
  const needle = query.trim().toLowerCase();
  const list = MOVIES.filter(
    (x) =>
      (lang === 'All' || x.language === lang) &&
      (!needle || [x.title, x.director, ...x.cast, ...x.genres].some((f) => f.toLowerCase().includes(needle))),
  );

  return (
    <>
      <section className="marquee" aria-labelledby="home-title">
        <img className="marquee-photo" src="/home/auditorium.jpg" fetchPriority="high" alt="" />
        <div className="container marquee-inner">
          <div className="marquee-copy">
            <p className="programme-label"><MapPin size={15} aria-hidden="true" /> Delhi cinema guide</p>
            <h1 id="home-title">The view from <em>your seat.</em></h1>
            <p className="marquee-lede">Find a film in Delhi. Step inside a model auditorium and see how the screen looks from your row.</p>
            <div className="marquee-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => moviesRef.current?.scrollIntoView({ block: 'start' })}><Ticket size={18} />Browse Movies</button>
              {featured && <button type="button" className="btn btn-glass btn-lg" onClick={() => setPreview(1)}><Box size={18} />Try a 3D seat</button>}
            </div>
            <ResumeBooking />
          </div>
          {heroShow && heroVenue && (
            <div className="marquee-show">
              <div className="marquee-film"><span className="programme-label">Featured screening</span><strong>{featured.title}</strong></div>
              <div className="marquee-venue"><span>{heroVenue.cinema.name}</span><small>{formatDate(heroShow.start)} · {formatTime(heroShow.start)}</small></div>
              <Link className="screening-link" to={`/book/${heroShow.id}`}>Explore seats</Link>
            </div>
          )}
        </div>
      </section>
      {preview !== null && featured && <SeatPreview initialIndex={preview} movie={featured} onClose={() => setPreview(null)} />}

      <section className="container hs" ref={moviesRef} id="movies">
        <div className="hs-head">
          <div>
            <h2 className="display">Now showing</h2>
            <p className="muted">
              {MOVIES.length} movies in {CINEMAS.length} Delhi cinemas this week. Pick one to see where and when it’s playing.
            </p>
          </div>
          <div className="hs-tools">
            <label className="search">
              <Search size={15} />
              <span className="sr-only">Search movies</span>
              <input
                type="search"
                name="q"
                value={query}
                onChange={(e) => update('q', e.target.value || null)}
                placeholder="Search movies, cast, director…"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            <div className="chips" role="group" aria-label="Filter by language">
              {['All', ...languages()].map((l) => (
                <button key={l} type="button" aria-pressed={lang === l} className={`chip ${lang === l ? 'on' : ''}`} onClick={() => update('lang', l === 'All' ? null : l)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
        {list.length ? (
          <div className="movie-grid">
            {list.map((x) => (
              <MovieCard key={x.id} movie={x} cinemas={cinemaCount(x.id)} />
            ))}
          </div>
        ) : (
          <div className="no-results" role="status">
            <p>No movies match {needle ? `“${query.trim()}”` : 'that filter'}.</p>
            <button type="button" className="btn btn-secondary" onClick={() => setParams({}, { replace: true })}>
              Clear Filters
            </button>
          </div>
        )}
      </section>

      <RowComparison onPreview={featured ? setPreview : undefined} />

      <section className="container hs" aria-labelledby="how-title">
        <div className="hs-head">
          <div>
            <h2 id="how-title" className="display">
              How it works
            </h2>
            <p className="muted">Choose a screening, compare seats and try checkout.</p>
          </div>
        </div>
        <div className="how">
          <div className="how-list" role="tablist" aria-label="Steps" aria-orientation="vertical">
            {STEPS.map((step, i) => (
              <button
                key={step.title}
                type="button"
                role="tab"
                id={`step-tab-${i}`}
                aria-selected={step === STEPS[stepIndex]}
                aria-controls="step-panel"
                tabIndex={i === stepIndex ? 0 : -1}
                className={`how-step ${i === stepIndex ? 'on' : ''}`}
                onClick={() => setStepIndex(i)}
                onKeyDown={(e) => {
                  const next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
                  if (!next) return;
                  e.preventDefault();
                  const to = (i + next + STEPS.length) % STEPS.length;
                  setStepIndex(to);
                  document.getElementById(`step-tab-${to}`)?.focus();
                }}
              >
                <span className="how-n" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="how-text">
                  <span className="how-title">{step.title}</span>
                  <span className="how-body">{step.body}</span>
                </span>
                {/* on phones every step shows its own picture under it */}
                <img className="how-img" src={step.img} width={1200} height={675} loading="lazy" decoding="async" alt="" />
              </button>
            ))}
          </div>
          <div className="how-stage" id="step-panel" role="tabpanel" aria-labelledby={`step-tab-${stepIndex}`}>
            {STEPS.map((step, i) => (
              <img
                key={step.img}
                className={i === stepIndex ? 'on' : ''}
                src={step.img}
                width={1200}
                height={675}
                loading="lazy"
                decoding="async"
                alt={i === stepIndex ? step.alt : ''}
                aria-hidden={i !== stepIndex}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="container hs" id="live">
        <div className="hs-head">
          <div>
            <h2 className="display">Live on the same screens</h2>
            <p className="muted">Stand-up, concerts, cricket on the big screen and theatre, with a 3D view from every seat.</p>
          </div>
          <Link to="/events" className="btn btn-secondary">
            All Live Shows
          </Link>
        </div>
        <div className="event-grid">
          {/* one of each kind */}
          {EVENTS.filter((e, i) => EVENTS.findIndex((x) => x.kind === e.kind) === i).map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      </section>

      <section className="container hs" id="cinemas">
        <div className="hs-head">
          <div>
            <h2 className="display">Eight cinemas across Delhi</h2>
            <p className="muted">From Saket and Vasant Kunj to Connaught Place, Daryaganj and Dwarka.</p>
          </div>
          <Link to="/cinemas" className="btn btn-secondary">
            All Cinemas
          </Link>
        </div>
        <ul className="ct-grid">
          {CINEMAS.map((c) => (
            <li key={c.id}>
              <Link to={`/cinema/${c.id}`} className="ct">
                <img src={sized(c.photo, 500)} width={500} height={375} loading="lazy" decoding="async" alt="" />
                {c.photo.note?.startsWith('Representative') ? <span className="photo-tag">Representative photo</span> : null}
                <span className="ct-text">
                  <b>{c.name}</b>
                  <span>{c.area}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {heroShow ? (
          <div className="home-close">
            <Backdrop movie={featured} className="home-close-bg" />
            <div className="home-close-scrim" />
            <Link to={`/movie/${featured.id}`} className="home-close-poster" tabIndex={-1} aria-hidden="true">
              <Poster movie={featured} />
            </Link>
            <div className="home-close-copy">
              <h2 className="display">{featured.title}</h2>
              <p>
                Featured at {heroVenue?.cinema.name}, {heroShow.dateKey === today ? 'today' : formatDate(heroShow.start)} at{' '}
                {formatTime(heroShow.start)}. Pick your seat in 3D before you pay.
              </p>
              <div className="home-close-cta">
                <Link className="btn btn-primary btn-lg" to={`/movie/${featured.id}`}>
                  Book Tickets
                </Link>
                <Link className="btn btn-glass btn-lg" to="/events">
                  Browse Live Shows
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
