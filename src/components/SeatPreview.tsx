import { lazy, Suspense, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { layout, views } from '../lib/previewSeats';
import type { Movie } from '../data/movies';

const HeroHall = lazy(() => import('./HeroHall'));
export default function SeatPreview({ movie, onClose, initialIndex = 1 }: { movie: Movie; initialIndex?: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(initialIndex);
  const [unavailable, setUnavailable] = useState(false);
  const fallback = useCallback(() => setUnavailable(true), []);
  const seat = views[index].seat;
  const metric = layout.metrics[seat.index];
  useLayoutEffect(() => {
    const element = dialog.current!;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      opener?.focus({ preventScroll: true });
      document.body.style.overflow = overflow;
    };
  }, []);
  return (
    <dialog className="seat-preview" ref={dialog} aria-labelledby="preview-title" onCancel={onClose}>
      <header>
        <div><p className="programme-label">Large-screen auditorium</p><h2 id="preview-title">Seat preview</h2></div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close seat preview"><X size={18} /></button>
      </header>
      <div className="preview-view">
        <img className="preview-still" src={`/halls/preview-${index}.jpg`} alt={`Screen seen from seat ${seat.id}`} />
        {!unavailable && (
          <Suspense fallback={null}>
            <HeroHall layout={layout} movie={movie} seatId={seat.id} onUnavailable={fallback} />
          </Suspense>
        )}
      </div>
      <div className="preview-controls">
        {unavailable && <p>Showing still views from the auditorium model.</p>}
        <div className="chips" role="group" aria-label="Choose a seat view">
          {views.map((view, i) => <button type="button" key={view.seat.id} className={i === index ? 'chip on' : 'chip'} aria-pressed={i === index} onClick={() => setIndex(i)}>{view.label}</button>)}
        </div>
        <p aria-live="polite"><b>Seat {seat.id}</b> · {metric.distance.toFixed(1)} m from screen · {Math.round(metric.hAngle)}° field of view</p>
      </div>
    </dialog>
  );
}
