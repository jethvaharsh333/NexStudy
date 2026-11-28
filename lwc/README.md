# LearnWithCourses

Course web app built with Next.js 14, Auth.js v5, Prisma + MongoDB, Cloudinary media and Stripe checkout.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env` and fill in the required values before using auth, uploads or seeding. The seed and media scripts load `lwc/.env` explicitly; Next.js also loads `.env.local` if you prefer to keep local overrides there.

`npm install` runs `prisma generate` automatically through `postinstall`.

## Seed data

The seed creates:

- **Free course:** `ReactJS Basics`, price `0`, all 3 chapters free.
- **Paid course:** `Advanced NodeJS`, price `49`, only the first chapter is a free preview.

Each course has 1 cover image and 3 videos sourced from `public/seed/courses/`. The seed writes Cloudinary **public IDs** to the database, and `npm run media:upload` publishes the exact local files under those IDs.

### Method A — Existing database: reset, upload media, seed

Use this when the database already exists and you want to wipe it completely before reseeding.

```bash
npm run db:reset
npm run media:upload
npm run db:seed
```

`npm run db:reset` deletes all records from all collections, including users, accounts, tokens, categories, courses, chapters, attachments, purchases, progress and boards. It does **not** delete Cloudinary assets; `media:upload` overwrites the seed public IDs.

After a full reset, `db:seed` creates a fresh seed teacher if no user exists. You can set `SEED_TEACHER_EMAIL` and `SEED_TEACHER_PASSWORD` in `.env`, or `SEED_TEACHER_ID` to assign the courses to an existing user.

### Method B — Brand-new empty database

Set `DATABASE_URL` in `.env` to the new MongoDB database, then run:

```bash
npx prisma db push
npx prisma generate
npm run media:upload
npm run db:seed
```

Notes:

- `npx prisma db push` creates the collections and indexes from `prisma/schema.prisma`.
- MongoDB does not support `prisma migrate dev`; use `db push` instead.
- `npx prisma generate` only regenerates Prisma Client code. It is not required just because the database is new, but it is safe to run and is required after schema changes or a fresh `node_modules`.
- `npm run db:reset` is not needed on an empty database.

## Available scripts

```bash
npm run dev           # start the dev server
npm run build         # production build
npm run start         # start the production server
npm run lint          # eslint

npm run db:reset      # delete every database record
npm run db:seed       # reset courses and create the two seed courses
npm run media:upload  # upload seed images/videos to Cloudinary
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn)
- [Prisma MongoDB docs](https://www.prisma.io/docs/orm/overview/databases/mongodb)
- [Cloudinary docs](https://cloudinary.com/documentation)
