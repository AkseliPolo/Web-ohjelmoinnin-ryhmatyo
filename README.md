# Movie website

A web app for groups of friends and film clubs to discover movies, review them and share recommendations within their own group.

Built as a group project for the OAMK *Web Programming Application Project* course.

**Live app:** https://movieappp-api-h0c4czgzbjbdanf2.westeurope-01.azurewebsites.net

## Features

- **Browse and search movies:** featured movies, top 10 lists, search by title, and filters by genre, year, actor and rating. Movie data comes from [TMDB](https://www.themoviedb.org/).
- **Movie page:** poster, details, trailer, similar movies, and where to watch in Finland (in theaters now, streaming, rent or buy).
- **Reviews:** rate movies 1–5 stars and write reviews, then edit or delete them later.
- **Watchlists:** save movies to one or more named watchlists, and share a watchlist with a link that works without logging in.
- **Groups:** create groups, request to join, approve or reject members, chat in the group, and invite people with invite links.
- **User accounts:** register, log in, and a profile page with your reviews, groups and watchlist.

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Bootstrap |
| Backend | Node.js 24, Express 5 |
| Database | PostgreSQL 18 |
| Authentication | JWT in an HTTP-only cookie, passwords is hashed with bcrypt |
| External API | TMDB  |
| Development | Docker Compose, ESLint, Vitest |
| Deployment | Azure App Service, Azure Database for PostgreSQL, GitHub Actions |

```text
Browser ──► Frontend (React)  :5173
              │
              ▼
            Backend (Express) :3000 ──► TMDB API
              │
              ▼
            PostgreSQL        :5433 (Docker)
```

## Getting started

### Requirements

- Git
- Docker Desktop
- A TMDB API key (free): https://www.themoviedb.org/settings/api

## Project structure

```text
├── api/                    Backend (Express)
│   ├── app.js              Express app, middleware and routes
│   ├── routes/             URL routes
│   ├── controllers/        Request handling and validation
│   ├── models/             Database queries (pg)
│   ├── services/           TMDB client and helpers
│   ├── middleware/         Authentication
│   └── database/           SQL schema
├── src/                    Frontend (React)
│   ├── pages/              Pages (one per route)
│   ├── components/         Reusable components and styles
│   ├── context/            Login state (AuthContext)
│   └── api.js              Fetch helper
├── tests/                  Vitest unit and integration tests
├── Docs/                   Requirements, ER diagram, sprints
├── watchlists.sql          Migration for multiple watchlists
└── docker-compose.yml      Frontend, backend and database services
```

## Database

![ER diagram](Docs/ER-kaavio.png)

Main tables: `users`, `movies`, `reviews`, `watchlists`, `watchlist_items`, `groups`, `group_members`, `group_join_requests`, `group_messages` and `share_links`.


## Authentication

After a successful login the backend sets the JWT in an **HTTP-only cookie** . The browser sends the cookie automatically, and JavaScript cannot read it.

## API

All endpoints start with `/api`.  mean that the user must be logged in.

### Users

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/users/register` | Create an account |
| POST | `/users/login` | Log in and set the auth cookie |
| POST | `/users/logout` | Log out and clear the cookie |
| GET | `/users/me`  | Current user |

### Movies

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/movies/featured` | Featured movies for the front page |
| GET | `/movies/popular` | Top 10 popular movies |
| GET | `/movies/latest` | Latest movies in Finnish theaters |
| GET | `/movies/people/popular` | Top 10 popular actors |
| GET | `/movies/search?q=` | Search by title |
| GET | `/movies/discover` | Filter by `genre`, `year`, `yearFrom`, `yearTo`, `cast`, `crew`, `minRating`, `sort` |
| GET | `/movies/genres` | Genre list |
| GET | `/movies/people?q=` | Search for people |
| GET | `/movies/:id` | Movie details and trailer |
| GET | `/movies/:id/recommendations` | Similar movies |
| GET | `/movies/:id/availability` | Theaters and watch providers in Finland |

### Reviews

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/reviews/movie/:movieId` | Reviews of a movie |
| POST | `/reviews/movie/:movieId` | Create or update your review |
| GET | `/reviews/mine` | Your reviews |
| PUT | `/reviews/:id` | Edit a review |
| DELETE | `/reviews/:id` | Delete a review |

### Watchlists

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/watchlist` | Movies in your watchlists |
| GET | `/watchlist/:tmdbId` | Check if a movie is saved |
| POST | `/watchlist/:tmdbId` | Add a movie |
| DELETE | `/watchlist/:tmdbId` | Remove a movie |
| GET, POST | `/watchlist/lists` | List or create watchlists |
| PATCH, DELETE | `/watchlist/lists/:listId` | Rename or delete a watchlist |
| GET, POST, DELETE | `/watchlist/share` | Get, create or revoke your share link |
| GET | `/shared/watchlist/:token` | View a shared watchlist (no login needed) |

### Groups

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/groups` | All groups |
| GET | `/groups/mine` | Your groups |
| POST | `/groups` | Create a group |
| GET | `/groups/:id` | Group details |
| POST | `/groups/:id/requests` | Request to join |
| GET | `/groups/:id/requests` | Pending requests (admin) |
| PATCH | `/groups/:id/requests/:requestId` | Approve or reject (admin) |
| GET | `/groups/:id/members` | Members |
| DELETE | `/groups/:id/members/me` | Leave the group |
| GET, POST | `/groups/:id/messages` | Read or send chat messages |
| POST | `/groups/:id/invite-links` | Create an invite link (admin) |
| GET | `/groups/invites/:token` | Preview an invite |
| POST | `/groups/invites/:token/join` | Join with an invite link |

Errors are returned as `{ "error": { "message": "...", "status": 400 } }`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev:web` | Start the frontend (Vite) |
| `npm run dev:api` | Start the backend with auto-reload |
| `npm run build` | Build the frontend into `dist/` |
| `npm start` | Start the backend in production mode |
| `npm test` | Run unit tests |
| `npm run test:integration` | Run integration tests |
| `npm run lint` | Run ESLint |

## Deployment

The `main` branch deploys automatically with GitHub Actions to Azure App Services.

We did testings on the `testi` branch and merged to `main` with pull requests.

## SCRUM

The project was built in multiple SCRUM in sprints. Some of our sprints were more efficient and had many tasks done in a sprint, but in some sprints we as a group had some stuff outside of school that made some of the sprints not so efficient. 

![Burn-up chart](Docs/scrum-burnup.png)

## Documentation

- [Requirements specification](Docs/vaatimusmaarittely.md)
- [Definition of done](Docs/definition-of-done.md)
- [ER diagram](Docs/ER-kaavio.png)
- [Sprints](Docs/sprints)

## Team

- [Akseli Polojärvi](https://github.com/AkseliPolo)
- [Kasperi Salmela](https://github.com/kasperisalmela)
- [Niklas Lampinen](https://github.com/NNIKLASS)
- [Tuomo Salo](https://github.com/tuomosalo95)
