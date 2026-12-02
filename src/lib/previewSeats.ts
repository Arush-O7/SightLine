import { getLayout } from './hall';

export const layout = getLayout('h2');
export const views = [
  { label: 'Front row', seat: layout.grid[0][layout.perRow / 2 - 1] },
  { label: 'Centre', seat: layout.byId.get(layout.bestSeatId)! },
  { label: 'Back row', seat: layout.grid[layout.grid.length - 1][layout.perRow / 2 - 1] },
];
