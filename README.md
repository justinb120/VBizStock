# VBizStock – Sales & Inventory

React (Vite) frontend · Express API as Vercel serverless functions · PostgreSQL on Supabase.

Live site: https://vbizstock-finalver.vercel.app/

## Data
- Database: the original project export (MySQL) was converted to PostgreSQL and hosted on Supabase.
  - `database/supabase_schema.sql` – converted PostgreSQL schema (already run in Supabase).
  - `database/db_project.sql` – put your original MySQL export here (it was not in the files provided).
- **Full CRUD table:** `product` (Products page: create, read, update, delete).
- **Lookup tables (read-only in the UI dropdowns/list):** `category` (product dropdown, filter, names in the list) and `role`.
- Other tables used: `supplier`, `product_supplier`, `inventory_movement`, `sale`, `sale_item`, `users`.

## Project layout
```
index.html, vite.config.mjs      Vite entry/config
src/                             React app (pages, components, auth, api helper, style.css)
api/index.js                     Vercel serverless entry -> server/routes.js
server/routes.js                 Express routes (auth, CRUD, sales) using `pg` -> Supabase
server/dev.js                    Local API server (npm run dev)
vercel.json                      /api/* -> serverless function, everything else -> SPA
```

## Run locally
1. `cp .env.example .env` and fill `DATABASE_URL` (Supabase -> Connect -> Transaction pooler, port 6543) and `JWT_SECRET`.
2. `npm install`
3. `npm run dev` -> open http://localhost:5173 (Vite proxies `/api` to the Express server on :3000).

## Deploy on Vercel
1. Push the repo to GitHub and import it in Vercel (Framework preset: **Vite**; build `npm run build`, output `dist`).
2. Settings -> Environment Variables: `DATABASE_URL` (Supabase pooler string) and `JWT_SECRET`.
3. Deploy. `vercel.json` already routes `/api/*` to the serverless API and everything else to the React app.

## Login
Admin: username = `admin` / password = `12345678` · Staff: username = `staff` / password = `12345678`
(If the `users` table is empty, the login page asks you to create the first Admin.)

## Notes
- `JWT_SECRET` **must** be set in Vercel; without it each serverless instance invents its own secret and logins randomly fail.
- Use the Supabase **Transaction pooler** string (port 6543) for `DATABASE_URL`; the direct connection exhausts connections on serverless.
- Redeploy after changing environment variables (Vercel only applies them to new deployments).
