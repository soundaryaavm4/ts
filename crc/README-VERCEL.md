# Deploy to Vercel (Node + React)

This repo now includes a Vercel-friendly Next.js fullstack app (Node.js + React) that keeps the same UI/layout and features.

## What you need on Vercel

- **Vercel Postgres** (for courses/nodes/history/time tracking)
- **Vercel Blob** (for file uploads)

## Environment variables (Vercel → Project → Settings → Environment Variables)

- `POSTGRES_URL` (provided by Vercel Postgres)
- `BLOB_READ_WRITE_TOKEN` (provided by Vercel Blob)

## First-time DB setup

On first deploy, run Prisma migrations:

- Locally:
  - `npm i`
  - `npx prisma migrate dev`
  - Push to GitHub
- On Vercel (recommended):
  - Deploy once
  - In Vercel → Storage → Postgres, copy `POSTGRES_URL`
  - Use Vercel “Redeploy” after adding env vars

## Run locally

- `npm i`
- `npx prisma migrate dev`
- `npm run dev`

Then open `http://localhost:3000`.

