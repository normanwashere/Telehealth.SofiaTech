# SofiaTech LGU Digital Health Proposal

A React and Vite proposal application for exploring live Philippine location data, calculating an LGU telehealth package, and generating proposal documents locally.

## Features

- Live-only Supabase location directory and demographics
- Shareable proposal URLs using the selected location ID
- Proposal, quotation, invitation, and executive summary templates
- PDF and editable Word export generated in the browser
- No document persistence or server-side document storage

## Local Setup

**Prerequisite:** Node.js 20.19 or newer

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and provide the public Supabase values:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-public-anon-key
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

There is intentionally no bundled or cached location fallback. A missing configuration or unavailable live database is shown to the user as an error.

## Database

Apply the SQL migrations in `supabase/migrations` in filename order. The public client reads the `v_location_directory` view; row-level security allows public reads and denies public writes to the source table.

Run `supabase/tests/live_location_directory.sql` in the Supabase SQL editor after migration to verify row counts, identifiers, and read policies.

## Verification

```bash
npm test
npm run build
```

Generated documents are downloaded directly from the current browser session. They are not saved, approved, signed, or assigned an official procurement number by the application.
