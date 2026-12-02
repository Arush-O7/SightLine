import { useEffect, useRef } from 'react';
import { HallScene } from '../three/HallScene';
import { paintArt, paintPhoto } from '../lib/art';
import { referenceFrame } from '../lib/screenPhoto';
import type { HallLayout } from '../lib/hall';
import type { Movie } from '../data/movies';

interface Props {
  layout: HallLayout;
  movie: Movie;
  seatId: string;
  onUnavailable: () => void;
}

export default function HeroHall({ layout, movie, seatId, onUnavailable }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HallScene | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let scene: HallScene;
    const screen = layout.config.screen;
    const art = paintArt(movie, 'backdrop', 1280, 1280 * screen.height / screen.width);
    try {
      scene = new HallScene(mount, layout, art);
    } catch {
      onUnavailable();
      return;
    }
    sceneRef.current = scene;
    scene.setLights('movie');
    void paintPhoto(art, referenceFrame).then(ok => {
      if (ok && sceneRef.current === scene) scene.refreshScreen();
    });
    return () => {
      sceneRef.current = null;
      scene.dispose();
    };
  }, [layout, movie, onUnavailable]);

  useEffect(() => {
    sceneRef.current?.enterSeatView(seatId);
  }, [seatId, layout, movie]);

  return <div className="hero-hall" ref={mountRef} aria-hidden="true" />;
}
