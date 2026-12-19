# EventHive API

EventHive is a RESTful backend for community event management and ticket booking. It supports attendee and organizer accounts, public event discovery, seat inventory management, booking history, and booking cancellation.

## Project links

- **GitHub repository:** https://github.com/muntasir-mahmud-abdullah/event-booking-api
- **Live API:** https://event-booking-api-delta.vercel.app/
- **API base URL:** https://event-booking-api-delta.vercel.app/api/v1
- **Technical walkthrough:** https://drive.google.com/file/d/1CwSuR7YU8dp_CsSUrjlaownlTEVw5lHk/view?usp=sharing , https://drive.google.com/file/d/11p2gaZw_e75E8yf64-4tr17yyCsQXrYG/view?usp=sharing

## Features

- User registration and login with bcrypt password hashing.
- JWT authentication using an `{ id, role }` payload.
- Role-based authorization for organizer-only event management.
- Public event listing, case-insensitive partial search, and event details.
- Event creation, partial updates, and deletion with ownership checks.
- Transactional ticket booking and cancellation.
- Seat inventory protection against overselling.
- Booking history scoped to the authenticated user.
- PostgreSQL constraints for unique email addresses, relationships, allowed values, and seat/price rules.
- Centralized error handling that does not expose stack traces or raw SQL error details.

## Technology stack

- **Runtime:** Node.js 22+
- **Language:** TypeScript
- **Framework:** Express 5
- **Database:** PostgreSQL
- **Database driver:** Native `pg` Pool
- **Password hashing:** `bcryptjs`
- **Authentication:** `jsonwebtoken`
- **Build tool:** `tsup`
- **Development runner:** `tsx`

The project uses parameterized SQL and does not use an ORM.

## Architecture

The application is organized by feature and follows a layered request flow:

```text
HTTP Request
    ↓
Route
    ↓
Middleware (authentication / authorization)
    ↓
Controller
    ↓
Service (validation and business rules)
    ↓
Repository (parameterized SQL)
    ↓
PostgreSQL
```

### Layer responsibilities

- **Routes** define endpoint paths and middleware order.
- **Middleware** handles authentication and role/permission checks.
- **Controllers** translate HTTP input into service calls and format responses.
- **Services** enforce validation, ownership, booking rules, and transaction boundaries.
- **Repositories** contain SQL queries and database access.

### Main source structure

```text
src/
├── app.ts
├── server.ts
├── config/
│   ├── db.ts
│   └── env.ts
├── middleware/
│   ├── authenticate.ts
│   ├── authorize.ts
│   └── globalErrorHandler.ts
├── modules/
│   ├── auth/
│   ├── event/
│   └── booking/
├── types/
│   └── express.d.ts
└── utils/
```

## Getting started

### Prerequisites

- Node.js 22 or later
- npm
- A PostgreSQL database (local PostgreSQL, Neon, Supabase, or Aiven)

### 1. Clone the repository

```bash
git clone https://github.com/muntasir-mahmud-abdullah/event-booking-api.git
cd event-booking-api
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a `.env` file in the project root and configure the following values:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/eventhive
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
PORT=3000
```

| Variable | Description | Default / requirement |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret used to sign and verify JWTs | Required |
| `JWT_EXPIRES_IN` | JWT expiration duration | Defaults to `1d` |
| `PORT` | Local server port | Defaults to `3000` |

The application loads local environment variables using `dotenv.config()`. Do not commit `.env` or real credentials. Configure production secrets in the hosting provider's environment settings.

### 4. Create the PostgreSQL database

Create an empty database named `eventhive`, or use another database name and update `DATABASE_URL` accordingly. During application initialization, `src/config/db.ts` creates the `users`, `events`, and `bookings` tables when they do not already exist.

### 5. Run in development

```bash
npm run dev
```

The local API listens on the configured port. The default local base URL is:

```text
http://localhost:3000
```

### 6. Build and run

Compile the application with `tsup`:

```bash
npm run build
```

Start the compiled application:

```bash
npm start
```

The production start script runs `dist/server.js` with Node.js.

## Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Run the TypeScript server in watch mode using `tsx` |
| `npm run build` | Build the application using `tsup` |
| `npm start` | Run the compiled application using Node.js |

## API reference

**Production base URL:** `https://event-booking-api-delta.vercel.app/api/v1`

**Local base URL:** `http://localhost:3000/api/v1`

### Health check

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/` | Public | Check whether the API is responding |

The root health endpoint is available at `GET /` (outside the `/api/v1` route prefix). It returns `200 OK` with `success: true` when the API is running. Database connectivity is initialized during server startup.

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/signup` | Public | Register an attendee or organizer |
| `POST` | `/auth/login` | Public | Authenticate and receive a JWT |

#### Register

`POST /api/v1/auth/signup`

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`. Accepted values are `attendee` and `organizer`.

**Success:** `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-12-01T09:00:00.000Z",
    "updated_at": "2026-12-01T09:00:00.000Z"
  }
}
```

**Errors:** `400` validation failure; `409` email already registered.

#### Login

`POST /api/v1/auth/login`

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Success:** `200 OK`. The response includes `data.token` and `data.user` (`id`, `name`, `email`, and `role`). The password is not returned. An unknown email and an incorrect password use the same `401` response message.

**Errors:** `401` invalid email or password.

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/events` | Organizer | Create an event |
| `GET` | `/events` | Public | List events; optionally search title and description |
| `GET` | `/events/:id` | Public | Get one event, including organizer details |
| `PATCH` | `/events/:id` | Owning organizer | Update allowed event fields |
| `DELETE` | `/events/:id` | Owning organizer | Delete an event when it has no confirmed bookings |

#### Create an event

`POST /api/v1/events`

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "A practical session on modular TypeScript design.",
  "category": "tech",
  "date": "2027-01-20T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

The server takes `organizer_id` from the verified JWT and initializes `available_seats` to `total_seats`. Clients must not submit `organizer_id` or `available_seats`.

**Success:** `201 Created`.

**Errors:** `400` validation failure; `401` missing/invalid token; `403` caller is not an organizer.

#### List and search events

`GET /api/v1/events`

Optional query parameter:

```text
GET /api/v1/events?search=TypeScript
```

Search is case-insensitive and matches partial text in `title` or `description`. Results are ordered by `created_at` descending. A search with no matches returns `200 OK` with `data: []`.

#### Get one event

`GET /api/v1/events/:id`

Returns the event and its nested `organizer` object (`id`, `name`, and `email`).

**Errors:** `400` invalid ID; `404` event not found.

#### Update an event

`PATCH /api/v1/events/:id`

At least one of these fields is required: `title`, `description`, `category`, `date`, `location`, `total_seats`, or `price`.

Example request body:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Only provided fields are changed. When `total_seats` changes, the API recalculates `available_seats` as the new capacity minus confirmed tickets sold. A capacity below the number of confirmed tickets is rejected with `400`. A price change affects future bookings; existing booking `total_price` values are unchanged.

**Errors:** `400` invalid/empty update; `401` missing/invalid token; `403` caller does not own the event; `404` event not found.

#### Delete an event

`DELETE /api/v1/events/:id`

An event cannot be deleted while it has confirmed bookings. When deletion is allowed, the service removes its remaining booking records before deleting the event.

**Success:** `200 OK` with `data: null`.

**Errors:** `400` event has confirmed bookings; `401` missing/invalid token; `403` caller does not own the event; `404` event not found.

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/bookings` | Authenticated attendee or organizer | Book tickets; an organizer cannot book their own event |
| `GET` | `/bookings` | Any authenticated user | Get the current user's booking history |
| `PATCH` | `/bookings/:id/cancel` | Booking owner | Cancel a booking before the event starts |

#### Book tickets

`POST /api/v1/bookings`

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The server verifies that the event exists, is in the future, is not owned by the caller, and has enough available seats. The total price is calculated from the event's current price. Seat decrement and booking insertion happen in one database transaction.

**Success:** `201 Created`.

**Errors:** `400` invalid input, insufficient seats, or event already passed; `401` missing/invalid token; `403` organizer is booking their own event; `404` event not found.

#### Get current user's bookings

`GET /api/v1/bookings`

Returns only bookings belonging to the authenticated user's ID, newest first. Each item contains a nested `event` object with `id`, `title`, `date`, and `location`. An empty result is `200 OK` with `data: []`.

**Errors:** `401` missing/invalid token.

#### Cancel a booking

`PATCH /api/v1/bookings/:id/cancel`

No request body is required. Only the booking owner can cancel it. A cancelled booking cannot be cancelled again, and cancellation is rejected after the event has started. The booking status update and seat restoration happen in one database transaction.

**Success:** `200 OK`.

**Errors:** `400` invalid ID or event already started; `401` missing/invalid token; `403` booking belongs to another user; `404` booking not found; `409` booking already cancelled.

## Authentication

Every protected endpoint accepts either authorization header format:

```http
Authorization: Bearer <JWT_TOKEN>
```

or:

```http
Authorization: <JWT_TOKEN>
```

The token payload contains the authenticated user's numeric `id` and `role`. Missing, malformed, expired, or invalid tokens return `401`. A valid token with insufficient permissions returns `403`.

## Response format

Successful responses use this structure:

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Error responses use this structure:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

The `errors` array is optional for business-rule errors. Unexpected server errors return a generic `500` response; stack traces and raw SQL error details are not sent to clients.

## Database and consistency rules

The database contains three tables:

- **`users`** — account credentials and role.
- **`events`** — event data, capacity, available seats, price, and organizer reference.
- **`bookings`** — attendee, event, ticket count, total price, and booking status.

The schema enforces unique email addresses, valid roles and booking statuses, positive ticket and seat counts, non-negative prices, and foreign-key relationships. Booking creation and cancellation use database transactions to keep booking state and seat inventory consistent.

## Testing

The API was manually tested with Postman in both the local environment and the deployed Vercel environment. The verification covered the 10 API endpoints and the main success and failure paths, including:

- User registration and login.
- JWT authentication and role-based access control.
- Event creation, listing, search, retrieval, updating, and deletion.
- Event ownership checks and deletion restrictions for confirmed bookings.
- Booking creation and server-side price calculation.
- Booking history scoped to the authenticated user.
- Booking cancellation and seat restoration.
- Invalid input, missing/invalid authentication, and authorization failures.

These are manual integration checks; this section does not claim an automated regression test suite.

## Deployment

EventHive is deployed on Vercel.

- **Live API:** https://event-booking-api-delta.vercel.app/
- **API base URL:** https://event-booking-api-delta.vercel.app/api/v1

The deployed API was tested with Postman, including public endpoints, authenticated endpoints, event workflows, booking creation, and cancellation. Production environment variables are configured in the Vercel project settings. Never commit production secrets or a populated `.env` file.
