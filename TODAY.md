# Finish and submit TODAY: exact order

Do one phase at a time. At the end of each phase there is a CHECK. Do not continue until the CHECK passes. If it fails, copy the exact error text and ask for help.

Things only YOU can do (they need your logins): Atlas, Cloudflare login, GitHub push, Vercel, phone test, screenshots, submission.

## Phase 1 - Put the project in your repo (10 min)
1. Unzip `balochistan-tourism.zip`. Copy everything inside the `balochistan-tourism` folder into your `udhar-ledger` project folder (say Yes to replace). Delete the two `.gitkeep` files.
2. On GitHub: repo, Settings, rename the repo to `balochistan-tourism-planner` (the teacher will read this name). Then in the VS Code terminal:
```bash
git remote set-url origin https://github.com/YOUR-USERNAME/balochistan-tourism-planner.git
```
3. Make clean commits (the teacher marks your commit history):
```bash
git add .gitignore server/package.json server/wrangler.toml server/.env.example
git commit -m "Add backend setup for Cloudflare Workers"
git add server/src/index.js server/src/utils.js server/src/middleware server/src/routes/auth.js
git commit -m "Add database connection, validation, signup, login and JWT middleware"
git add server/src/routes/places.js server/src/routes/trips.js server/src/routes/distances.js server/src/data
git commit -m "Add places and trips CRUD with Balochistan starter data"
git add server/src/routes/ai.js
git commit -m "Add AI trip planner route"
git add client
git commit -m "Add React frontend: auth, explore, trips and AI screens"
git add README.md STEPS.md TODAY.md TEACHER-CHECKLIST.md
git commit -m "Add README and project checklists"
git push origin main
```
CHECK: refresh GitHub. You see `client`, `server`, the README. You do NOT see `.dev.vars` or `.env`.

## Phase 2 - Database (10 min, skip what you already did)
Atlas: free M0 cluster, database user (letters and numbers only in the password), Network Access `0.0.0.0/0`, copy the connection string, replace `<password>`.
CHECK: you have the string saved privately.

## Phase 3 - Backend on your computer (15 min)
```bash
cd server
npm install
copy .env.example .dev.vars      # Mac or Linux: cp .env.example .dev.vars
```
Open `.dev.vars` and put your real `MONGODB_URI` and a long random `JWT_SECRET` (30 or more random letters). Then:
```bash
npx wrangler login
npm run dev
```
Test in Thunder Client (`http://localhost:8787`):
1. `GET /` shows `ok: true`
2. `POST /api/auth/signup` body `{"name":"Ali","email":"ali@test.com","password":"123456"}`
3. `POST /api/auth/login`, copy the `token`
4. For the next calls add header `Authorization: Bearer <token>`
5. `POST /api/places/seed`, then `GET /api/places` (you should see about 40 places and people)
6. Create a trip: `POST /api/trips` with `{"title":"Makran Coast","fromCity":"Karachi","toCity":"Gwadar","distanceKm":625,"avgSpeedKmh":70,"days":3,"placeIds":["<id of a place>"]}`
7. `POST /api/ai/plan` with `{"tripId":"<trip id>"}`
CHECK: signup, login, places, trip and AI plan all work. Also try an empty body, which must give a clear error and not crash.

If MongoDB will not connect, in Atlas use Connect, Drivers and copy the standard (non-SRV) connection string. Paste the error here if it still fails.

## Phase 4 - Deploy the backend (10 min)
```bash
npx wrangler secret put MONGODB_URI
npx wrangler secret put JWT_SECRET
npx wrangler deploy
```
You get a link like `https://balochistan-tourism-api.YOUR-NAME.workers.dev`.
CHECK: open it in a browser (shows `ok: true`) and repeat signup, login and one places call on the LIVE link in Thunder Client.

## Phase 5 - Frontend on your computer (15 min)
```bash
cd ../client
npm install
copy .env.example .env           # Mac or Linux: cp .env.example .env
```
Edit `.env`: `VITE_API_URL=https://your-live-workers-link` (no slash at the end). Then `npm run dev` and open `http://localhost:5173`.
Because localhost:5173 is already allowed, the live API will accept it.
CHECK: signup, login, Load starter places, add, edit, delete, a trip with the quick-fill route, and the AI button.

## Phase 6 - Deploy the frontend (10 min)
1. Vercel: Add New, Project, import the repo, Root Directory `client`, Environment Variable `VITE_API_URL` = your Workers link, Deploy.
2. Copy your Vercel link. In `server/wrangler.toml` change:
```toml
ALLOWED_ORIGINS = "http://localhost:5173,https://YOUR-APP.vercel.app"
```
3. Run `npx wrangler deploy` again from the `server` folder.
```bash
git add server/wrangler.toml
git commit -m "Allow live frontend in CORS"
git push origin main
```
CHECK: the Vercel link works, signup and login work without "Failed to fetch".

## Phase 7 - Test on your phone (10 min)
Open the Vercel link in a private tab on your phone: signup, login, load places, create a trip, AI plan, edit, delete, logout. Fix anything that breaks only online.

## Phase 8 - README, screenshots, submit (15 min)
1. Take 4 screenshots (login, explore, trip detail with the AI plan, phone view) and add them to the README, with your live links at the top.
2. Commit and push:
```bash
git add .
git commit -m "Add live links and screenshots to README"
git push origin main
```
3. Open `TEACHER-CHECKLIST.md`, tick every box, and read the viva answers aloud twice.
4. Submit all four: GitHub link, live frontend link, live backend link, README.

## If something breaks
| Problem | Fix |
|---|---|
| "Failed to fetch" online | `VITE_API_URL` is wrong or the Vercel link is missing from `ALLOWED_ORIGINS` (then redeploy the backend) |
| Works locally, fails live | You forgot `wrangler secret put` for `MONGODB_URI` or `JWT_SECRET` |
| Cannot connect to MongoDB | Atlas Network Access must be `0.0.0.0/0`, and the password must have no special characters |
| Page refresh gives 404 on Vercel | `client/vercel.json` must be in the repo |
| 401 after some time | Your login expired. Log in again |
