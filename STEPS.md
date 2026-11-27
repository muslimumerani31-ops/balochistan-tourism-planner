# Balochistan Tourism Planner - Working Steps

Follow TODAY.md phase-by-phase. Do not proceed until the current phase CHECK passes.

1. Repository setup: rename the GitHub repository, set origin, and commit files in the order shown in TODAY.md.
2. MongoDB Atlas: create a database user and connection string; keep credentials private.
3. Local backend: install dependencies, create server/.dev.vars from server/.env.example, configure secrets, run Wrangler, and test endpoints.
4. Deploy backend: add Wrangler secrets and deploy; test the live API.
5. Local frontend: install dependencies, create client/.env from client/.env.example, configure VITE_API_URL, run Vite and test flows.
6. Deploy frontend to Vercel; configure VITE_API_URL and backend CORS; redeploy backend.
7. Test on a phone.
8. Add screenshots and live links to README, commit and push, complete TEACHER-CHECKLIST.md, and submit GitHub, frontend, backend, and README.

Do not put credentials, .env, or .dev.vars in GitHub.
