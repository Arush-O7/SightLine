import { ArrowUpRight } from 'lucide-react';
import { layout, views } from '../lib/previewSeats';

function HallSection() {
  const { screen } = layout.config;
  const scale = 10;
  const floor = 105;
  const x = (z: number) => 10 + z * scale;
  const y = (height: number) => floor - height * scale;
  return (
    <svg className="hall-section" viewBox={`0 -15 ${x(layout.zBack) + 12} 130`} aria-hidden="true">
      <path d={`M10 ${y(screen.bottom)}V${y(screen.bottom + screen.height)}`} stroke="#efc28b" strokeWidth="4" />
      {layout.grid.map(row => {
        const seat = row[0];
        return <g key={seat.id} fill="none" stroke="#9b9085" strokeLinejoin="round">
          <path d={`M${x(seat.z) - 6} ${y(seat.y) + 4}v-4h12`} strokeWidth="1" />
          <path d={`M${x(seat.z) - 3} ${y(seat.y) - 5}h5l1-6`} strokeWidth="2.5" />
        </g>;
      })}
      {views.map(({ seat }, i) => <g key={seat.id}>
        <path d={`M10 ${y(screen.bottom + screen.height / 2)}L${x(seat.z)} ${y(seat.y + 1.14)}`} stroke="#d4a670" opacity={i === 1 ? .85 : .4} strokeWidth="1" />
        <circle cx={x(seat.z)} cy={y(seat.y + 1.14)} r="2.5" fill="#f4ca95" />
        <text x={x(seat.z)} y={y(seat.y + 1.14) - (i === 1 ? 20 : 8)} textAnchor="middle" fill="#f5d8b6" fontSize="14">{seat.id}</text>
      </g>)}
    </svg>
  );
}

export default function RowComparison({ onPreview }: { onPreview?: (index: number) => void }) {
  return (
    <section className="container hs" aria-labelledby="compare-title">
      <div className="comparison-heading">
        <div><h2 id="compare-title">Front row to <em>back row.</em></h2>
          <p>One {layout.config.screen.width}-metre screen, seen from three rows.</p>
        </div>
        <HallSection />
      </div>
      <div className="comparison-frames">
        {views.map(({ label, seat }, index) => {
          const metrics = layout.metrics[seat.index];
          return <article key={seat.id}>
            <div className="comparison-slug"><h3>{label}</h3><span>Seat {seat.id}</span></div>
            <img src={`/halls/preview-${index}.jpg`} width="856" height="481" loading="lazy" alt={`Screen seen from seat ${seat.id} in the large-screen auditorium`} />
            <p>{metrics.distance.toFixed(1)} m from screen <span>·</span> {Math.round(metrics.hAngle)}° field of view</p>
            {onPreview && <button type="button" onClick={() => onPreview(index)} aria-label={`View ${label.toLowerCase()} in 3D`}>View in 3D <ArrowUpRight size={16} aria-hidden="true" /></button>}
          </article>;
        })}
      </div>
    </section>
  );
}
