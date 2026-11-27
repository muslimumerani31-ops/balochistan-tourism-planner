# Balochistan Tourism Planner

A full-stack web app that helps tourists discover places in Balochistan, save trips, and get an AI-written trip plan with safety advice.

**Live frontend:** (Add after frontend deployment)
**Live backend API:** (Add after backend deployment)
**Demo video (optional):** (Optional: add demo video link)

Built by Muslim Umerani, IT Hut Turbat, for the Final Project (MERN + AI).

## 1. The problem
Tourists find it hard to get clear, organised information about places to visit in Balochistan (sea, nature, heritage, villages), the order to visit them, and the safety situation. Many beautiful places stay unknown, and trips are planned from scattered posts.

## 2. Who faces it
Local and outside tourists, families, students and travel groups who want to visit Balochistan.

## 3. How the app solves it
- Shows places by category, with the district, what each place is known for, the best season, a safety note and a Google Maps link.
- Shows the coast in route order (Gadani to Jiwani).
- Lets a user save trips, pick places for each trip, and see the estimated travel hours.
- An AI feature writes a day-by-day plan from the user's own saved places, with safety advice.
- Shows a travel-safety banner on every main page.

## 4. Features
- Sign up and log in (passwords hashed with bcrypt, JWT login)
- Full CRUD on **places** and **trips** (add, view, edit, delete)
- Search and category filter
- Input validation with clear error messages (client and server)
- Responsive design that works on phones
- Starter data: Balochistan places, notable people and stays (loaded with one button)
- ONE AI feature: "Plan my trip with AI"

## 5. Tech stack
| Part | Technology |
|---|---|
| Database | MongoDB Atlas (free tier) |
| Backend | Node.js, Hono, deployed on Cloudflare Workers |
| Frontend | React (Vite), deployed on Vercel or Cloudflare Pages |
| AI | Cloudflare Workers AI (`@cf/meta/llama-3.1-8b-instruct`) |
| Auth | bcryptjs + JWT (Hono's built-in JWT helper) |

## 6. How the AI feature works
1. The user opens a trip and presses **Plan my trip with AI** (optionally typing a short question).
2. `POST /api/ai/plan` checks the JWT, loads the trip and its places from MongoDB, and checks they belong to this user.
3. The server builds a prompt from the saved data only (places in order, known-for, season, risk, safety notes).
4. The prompt tells the model to use only that data, not to invent hotels, prices or distances, and to follow a fixed format (day-by-day plan, what to carry, safety and risk).
5. The model reply is returned with a safety reminder added by the server, and saved on the trip.
6. If the AI fails or the input is bad, the user sees a clear message and the app does not crash.

## 7. Safety and honesty
- Risk levels (Medium or High) and best seasons are the author's suggestions, not official advice. No place is labelled "Low" risk.
- The UK government advises against all travel to Balochistan (page updated 18 Nov 2026) and the US level was reported as Level 4. Always check current official advisories.
- Items in the starter data are marked "not checked" until the user verifies them on a trusted source.
- Hotels are not invented. Only sourced stays are included.

## 8. Screenshots
After deployment, add screenshots for login, explore, trip detail with the AI plan, and phone view. Screenshots are not included yet.

## 9. Run locally
You need Node.js (LTS), a MongoDB Atlas cluster and a Cloudflare account.

**Backend**
```bash
cd server
npm install
cp .env.example .dev.vars     # then edit .dev.vars with your real MONGODB_URI and JWT_SECRET
npx wrangler login
npm run dev                   # API at http://localhost:8787
```

**Frontend**
```bash
cd client
npm install
cp .env.example .env          # VITE_API_URL=http://localhost:8787
npm run dev                   # app at http://localhost:5173
```

## 10. Deploy
**Backend (Cloudflare Workers)**
```bash
cd server
npx wrangler secret put MONGODB_URI
npx wrangler secret put JWT_SECRET
npx wrangler deploy
```
Then edit `ALLOWED_ORIGINS` in `server/wrangler.toml` to include your live frontend link (comma separated) and deploy again.

**Frontend (Vercel)**: import the repo, root directory `client`, add `VITE_API_URL` with your Workers link, deploy.

## 11. API routes
| Method and route | Purpose | Login needed |
|---|---|---|
| POST /api/auth/signup | Create account | No |
| POST /api/auth/login | Get a JWT | No |
| GET, POST /api/places | List, create places | Yes |
| POST /api/places/seed | Add starter places | Yes |
| GET, PUT, DELETE /api/places/:id | One place | Yes |
| GET, POST /api/trips | List, create trips | Yes |
| GET, PUT, DELETE /api/trips/:id | One trip | Yes |
| POST /api/ai/plan | AI trip plan | Yes |
| POST /api/distances/estimate | Estimate travel time from distance and speed | Yes |

## 12. Troubleshooting
- **Failed to fetch online:** `VITE_API_URL` or `ALLOWED_ORIGINS` is wrong.
- **Works locally, fails live:** the secrets were not added to Cloudflare.
- **Cannot connect to MongoDB:** Atlas Network Access must allow `0.0.0.0/0`.
- **MongoDB SRV error on Workers:** in Atlas choose Connect, Drivers, and copy the standard (non-SRV) connection string instead.

## 13. Future improvements
Real-time road conditions, offline mode, verified hotel booking links, Urdu and Balochi language support, and a map view.
