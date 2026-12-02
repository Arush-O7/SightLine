import { paintPhoto } from './art';
import { useStore } from './store';
import type { Movie } from '../data/movies';

export const referenceFrame = '/halls/projection-landscape.jpg';

/** Use venue artwork when available, falling back to the local projection reference. */
export async function paintScreen(canvas: HTMLCanvasElement, movie: Movie): Promise<boolean> {
  const still = useStore.getState().media[movie.id]?.backdrop ?? movie.photo?.src;
  if (still && await paintPhoto(canvas, still)) return true;
  return paintPhoto(canvas, referenceFrame);
}
