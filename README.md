# POI-Angular

A remake in Angular of a project once started in 2007. This is a POI app based on [OpenStreetMap](https://www.openstreetmap.org/#map=8/50.510/4.475) and [Leaflet](https://leafletjs.com/).

- Frontend: Angular 22 (standalone components, zoneless), Angular Material, Leaflet 1.9 with leaflet.markercluster 2 — in `src/clt`
- Backend: Express 5 + Sequelize 6 on PostgreSQL — in `src/srv`

## Prerequisites

- Node.js 22.12 or newer (24 LTS recommended)
- Docker (Docker Desktop or OrbStack), for the local database

## Setup

```bash
npm install
npm run setup
```

`npm run setup` does everything needed for a working database:

1. Creates `.env` from `.env-sample` with a random database password (an existing `.env` is kept; only missing keys are added).
2. Starts PostgreSQL 18 in Docker (`compose.yaml`), reachable only from this machine on port 5433.
3. Runs the migrations and seeders.

It is safe to run again. Other database commands:

```bash
npm run db:up        # start the database
npm run db:down      # stop it (the data is kept in a Docker volume)
npm run db:migrate   # run new migrations
npm run db:seed      # run new seeders
```

To use a PostgreSQL you already have instead of Docker, set `DBURL_dev` in `.env` to its URL and run `npm run setup`.

## Run in development

```bash
npm run server:dev   # API on http://localhost:$SPORT (default 1944), restarts on changes
npm run serve        # Angular on http://localhost:4200, /api is proxied to the API
```

If the API does not run on port 1944, change the target in `proxy.conf.json`.

## Run in production

```bash
npm run build
NODE_ENV=production npm start
```

The Express server serves the built app (`dist/ww2web/browser`) and the API on the same port.
To call the API from a site on another origin, list that origin in `CORS_ORIGIN`.

## Test

```bash
npm test
```
