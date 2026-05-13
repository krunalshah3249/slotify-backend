# Slotify — Backend

Lightweight scheduling API: hosts set availability, share a public link, visitors book 30-minute slots. Overlapping availability and double-booking the same slot are blocked in application logic.

## Stack

- Node.js 18+
- Express, Mongoose (MongoDB), JWT, bcrypt  
- **date-fns** for calendar checks (UTC `YYYY-MM-DD` days)

## Quick start

1. **MongoDB** running locally (or set `MONGODB_URI` to your cluster).

2. Copy env and edit secrets:

   ```bash
   cp .env.example .env
   ```

   | Variable | Purpose |
   |----------|---------|
   | `PORT` | HTTP port (default `5000`) |
   | `MONGODB_URI` | Mongo connection string |
   | `JWT_SECRET` | Signing key for access tokens |
   | `BOOKING_BASE_URL` | Prefix for generated public links (e.g. frontend origin) |

3. Install and run:

   ```bash
   npm install
   npm start
   ```

   Dev with auto-restart: `npm run dev`

4. **Default admin** is created on server start **if** that email does not exist. You can also run only the seeder:

   ```bash
   npm run seed
   ```

   | Field | Value |
   |-------|--------|
   | Email | `admin@gmail.com` |
   | Password | `Admin@123` |

   Each admin user gets a unique `bookingSlug` (e.g. `slotify-admin-123`) stored on the user document.

## API overview

Base path: `http://localhost:<PORT>/api` (replace port from `.env`).

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/login` | No | Returns JWT + `{ name, email }` |
| POST | `/availability` | Bearer | Body: `date` (`YYYY-MM-DD`), `startTime`, `endTime` (`HH:mm`). Past dates and overlaps rejected. |
| POST | `/availability/generate-link` | Bearer | Returns `{ bookingLink }` using `BOOKING_BASE_URL` + `/book/:slug` |
| GET | `/book/:slug` | No | Validates slug; returns host `name` + sorted future `availableDates` |
| GET | `/book/:slug/slots?date=YYYY-MM-DD` | No | Open 30m slots for that day (booked slots removed) |
| POST | `/book/:slug` | No | Body: `date`, `startTime`, `endTime`, `visitorName`, `visitorEmail`. Duplicate active booking for same slug/date/slot → error |

**Responses:** JSON with `success` and either `message` / `data` / `token` as in your API contract.

## Project layout

```text
src/
  app.js, server.js
  config/       database connection
  controllers/  route handlers
  routes/       Express routers
  models/       User, Availability, Booking
  middlewares/  JWT auth, global error handler
  services/     Slot generation + dedupe
  validators/   Request validation helpers
  utils/        JWT helper, time/date helpers
  seeders/      Default admin user
```

## Notes for reviewers

- **Dates** in the API are calendar strings `YYYY-MM-DD`, stored as **UTC midnight** on `Availability.date` and `Booking.bookedDate` for consistent day queries.
- **Slots** are fixed **30 minutes**, generated from each availability window; bookings reference one availability row via `availabilityId`.
- **Protected routes** expect header: `Authorization: Bearer <token>` from login.
