# SightLine

SightLine lets you check the view from a cinema seat before you book. Pick a show in Delhi and tap a seat to see the screen at eye level. Try the front row, then move a few rows back to see how the angle changes.

If you’re going with friends, **Pick for Me** finds seats together by view, aisle access, or price. If you need to leave by a certain time, **Finish by** filters screenings using the listed runtime.

[Open the live demo](https://sightline07.vercel.app)

![Switching between seat views in the 3D auditorium](docs/demo.webp)

## Try a booking

Choose **Continue With Demo Account** at sign-in. For checkout, use the test card `4111 1111 1111 1111`. Your ticket includes a snapshot from your seat. The demo uses sample layouts and showtimes. No money changes hands or seats are reserved at a real cinema.

## Run locally

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). The app uses SQLite by default. For PostgreSQL, email, or Google sign-in, see [.env.example](.env.example).

The frontend uses React and Three.js. The [hall model](src/lib/hall.ts) defines the rows, screen dimensions, and viewing angles. The [3D scene](src/three/HallScene.ts) uses those same measurements to position the camera.

## Checks

```sh
npm run build
npm run test:api
```

For browser tests, install Chrome and Python 3. With the dev server running, run `npm run test:e2e:setup` once, then `npm run test:e2e`.
