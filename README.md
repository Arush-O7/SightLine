# SightLine

SightLine lets you check the view from a cinema seat before you book. Pick a show in Delhi and tap a seat to see the screen at eye level. Try the front row, then move a few rows back to see how the angle changes.

If you’re going with friends, **Pick for Me** finds seats together by view, aisle access, or price. If you need to leave by a certain time, **Finish by** filters screenings using the listed runtime.

[Open the live demo](https://sightline07.vercel.app)

![Switching between seat views in the 3D auditorium](docs/demo.webp)

## Try a booking

Choose **Continue With Demo Account** at sign-in. For checkout, use the test card `4111 1111 1111 1111`. Your ticket includes a snapshot from your seat. The Delhi cinemas are real. The demo uses sample auditorium layouts, showtimes, prices, and availability. Checkout simulates payment and issues a demo ticket.

## How SightLine works

### From a seat to a view

Each auditorium is defined in metres. Screen dimensions, row spacing, aisle widths, and the rise between rows determine where each seat sits. When you tap a seat, the camera moves to eye height at that position. You can pin a second seat and compare the two views side by side.

The view score is a guide out of 100. Screen coverage carries 45% of the score and peaks when the screen fills about 50° of your horizontal view. The angle from the centreline accounts for 30%, and head tilt accounts for the remaining 25%. Open **Details** on a seat to see the measurements behind its score.

### From a showtime to a ticket

Set your group size before browsing showtimes. The score beside each time is the best average view still available for that many adjacent seats in one row and on the same side of an aisle. **Lowest total price** ranks those groups by cost and uses the view score to break ties. All times are shown in Delhi time. Finish estimates use the listed runtime, so allow extra time for trailers and intervals.

Continuing to checkout holds the selected seats for seven minutes. The server checks the seats and calculates the price again before confirming payment. Database constraints prevent two bookings for the same seat at the same show. If a payment request is retried, its idempotency key lets the server return the original booking. Confirmed tickets are saved under **My Tickets**, with a QR code and an option to add the show to your calendar.

## Architecture

```mermaid
flowchart LR
    Model["Shared hall and showtime models"] --> UI["React booking interface"]
    Model --> API["Node.js booking API"]
    UI --> Scene["Three.js auditorium"]
    UI -->|"/api"| API
    API --> DB[("SQLite or PostgreSQL")]
    API --> Pay["Test payment gateway"]
    API --> Mail["SMTP or demo inbox"]
```

Vite serves the React app and API together during development. The browser uses the shared models to draw the hall and rank seats. The server owns seat holds, bookings, and payments. Staff can edit the programme and prices from the admin pages.

| Working on | Start here |
| --- | --- |
| Seat geometry, view scores, and group selection | [Hall model](src/lib/hall.ts) |
| Camera movement and ticket snapshots | [3D auditorium](src/three/HallScene.ts) |
| Films, venues, and the daily programme | [Catalogue](src/data/) |
| Availability, checkout, and storage | [API handlers](server/app.ts) and [database](server/db.ts) |

## Run locally

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). The app uses SQLite by default. For PostgreSQL, email, or Google sign-in, see [.env.example](.env.example).

To run the production build locally, use `npm run build` followed by `npm start`.

## Checks

```sh
npm run build
npm run test:api
```

The API suite starts its own server and database to test seat holds, competing bookings, payment retries, cancellations, and account permissions.

For browser tests, install Chrome and Python 3. With the dev server running, run `npm run test:e2e:setup` once, then `npm run test:e2e`.
