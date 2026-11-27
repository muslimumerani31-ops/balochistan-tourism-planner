# Teacher requirements and where each one is done

Use this for your viva. Tick each box only after you tested it yourself.

| Requirement from the assignment | Where it is in the project | Done |
|---|---|---|
| Problem, who faces it, how the app solves it | README sections 1 to 3 | [ ] |
| MongoDB Atlas | `server/src/index.js` (connects with `MONGODB_URI`) | [ ] |
| Node.js backend with Hono on Cloudflare Workers | `server/src/index.js`, `server/wrangler.toml` | [ ] |
| React frontend on Vercel or Cloudflare Pages | `client/` | [ ] |
| At least ONE AI feature | `server/src/routes/ai.js`, button on `TripDetail.jsx` | [ ] |
| Signup and login with hashed passwords and JWT | `server/src/routes/auth.js` (bcryptjs, `sign`) | [ ] |
| Auth middleware protects routes | `server/src/middleware/auth.js` | [ ] |
| Full CRUD on 2 collections | `places.js` and `trips.js` (plus `users` for login only) | [ ] |
| Input validation and clear error messages | `server/src/utils.js` and the forms in `client/src/components` | [ ] |
| Responsive UI that works on mobile | `client/src/styles.css` (checked on your phone) | [ ] |
| Secrets in environment variables, never on GitHub | `.dev.vars`, `wrangler secret put`, `.gitignore` | [ ] |
| Everything works on the DEPLOYED version | Tested on the live links | [ ] |
| 2 collections, 5 to 6 screens | Login, Signup, Explore, Trips, Trip detail (5 screens) | [ ] |
| ONE AI feature, one button, one route | `POST /api/ai/plan`, "Plan my trip with AI" | [ ] |
| No payments, real-time chat, email verification, file uploads | None in the project | [ ] |
| GitHub repo public, clean commits, `.env.example` | `server/.env.example`, `client/.env.example` | [ ] |
| Live frontend link, live backend link | Written at the top of the README | [ ] |
| README with all required parts and screenshots | `README.md` | [ ] |
| Backend live by Thursday night | Deploy on Thursday 26 Nov | [ ] |
| Submit before the deadline (29 Nov) | Submit on Saturday night or Sunday morning | [ ] |

## Viva: answers you must be able to say
- **How does login work?** The user sends email and password. The server finds the user, compares the password with the stored hash using bcrypt, and sends back a JWT.
- **What is a JWT?** A signed text that proves who the user is. The server signs it with `JWT_SECRET` and checks the signature and expiry on every protected request.
- **Why hash passwords?** So that even if the database leaks, real passwords are not exposed.
- **How does a route talk to MongoDB?** The middleware in `index.js` opens a connection and gives the route `c.get('db')`; the route calls `collection('places').find(...)` and so on.
- **How does the AI route work?** See README section 6.
- **How did you deploy?** `wrangler secret put` for secrets, `wrangler deploy` for the backend, Vercel for the frontend with `VITE_API_URL`, and the frontend link added to `ALLOWED_ORIGINS`.
- **Why can no place be "Low" risk?** Official travel advisories do not support it, so the app only allows Medium or High and says they are suggestions.


## Additional route test
- [ ] `POST /api/distances/estimate` with `{ "distanceKm": 625, "avgSpeedKmh": 70 }` and an Authorization Bearer token returns an estimated time.
- [ ] Invalid values return a clear 400 error.
