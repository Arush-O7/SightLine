import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import CinemaCard from '../components/CinemaCard';
import { CINEMAS } from '../data/cinemas';
import { dayKey } from '../data/movies';
import { HALLS } from '../lib/hall';
import { useTitle } from '../lib/useTitle';

export default function CinemasPage() {
  useTitle('Cinemas');
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const hall = HALLS.find(h => h.id === params.get('hall'));
  const update = (key: string, value: string) => setParams(prev => {
    const next = new URLSearchParams(prev);
    if (value) next.set(key, value);
    else next.delete(key);
    return next;
  }, { replace: true });
  const venues = CINEMAS.filter(c =>
    (c.name + ' ' + c.area).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()) &&
    (!hall || c.screens.some(s => s.hallId === hall.id))
  );
  const today = dayKey();
  return (
    <div className="container section cinemas-page">
      <div className="section-head">
        <div><h1 className="display">Cinemas in Delhi</h1><p className="muted">Find a cinema by neighbourhood or auditorium type.</p></div>
      </div>
      <div className="venue-finder">
        <label className="search"><Search size={16} /><input type="search" aria-label="Search cinemas or neighbourhoods" placeholder="Cinema or neighbourhood" value={query} onChange={e => update('q', e.target.value)} /></label>
        <div className="chips" role="group" aria-label="Auditorium type">
          {[{ id: '', format: 'All' }, ...HALLS].map(h => <button type="button" key={h.id} aria-pressed={(hall?.id ?? '') === h.id} className={`chip ${(hall?.id ?? '') === h.id ? 'on' : ''}`} onClick={() => update('hall', h.id)}>{h.format}</button>)}
        </div>
      </div>
      <p className="venue-count" role="status">{venues.length} {venues.length === 1 ? 'cinema' : 'cinemas'}</p>
      {venues.length ? <div className="cinema-grid">
        {venues.map(c => <CinemaCard key={c.id} cinema={c} dayKey={today} level={2} />)}
      </div> : <div className="no-results"><p>No cinemas match these filters.</p><button type="button" className="btn btn-secondary" onClick={() => setParams({}, { replace: true })}>Clear filters</button></div>}
    </div>
  );
}
