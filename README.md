# CloudWise – Smart Cloud Cost Advisor

**Student:** Yash Bhardwaj  
**Roll number:** ENTER YOUR ROLL NUMBER  
**Problem chosen:** Problem 2 – CloudWise  
**Summary:** Recommends cloud models, compares monthly cost and simulates elastic scaling.

## 1. System parameters
The hackathon values are stored in `config/cloudRates.js`: 70% target utilisation, minimum one instance, one-hour scale-up delay, 720 monthly hours, and the fictional ABES Cloud rate card.

## 2. Technical architecture
- Frontend: Next.js pages, deployed on Vercel (PaaS).
- Backend: Next.js Route Handlers / serverless functions on Vercel (PaaS).
- Database: Neon PostgreSQL (managed database / DBaaS).
- Object storage: Not required.
- Calculator: JavaScript module in `lib/calculator.js`.

## 3. Proof of zero cost
Use only free tiers. No credit or debit card was entered and no paid plan was started. Verify current provider free-tier terms before deployment.

## 4. Scaling to 800 users
The application is stateless and its API routes can run as serverless functions. If 800 users submit at once, request concurrency or database connection limits may become the first bottleneck. Serverless concurrency and database pooling/limits must be monitored. The app does not claim unlimited capacity.

## 5. Setup and API
1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add the Neon connection string as `DATABASE_URL`.
5. Run the SQL in `database/schema.sql` in Neon SQL Editor.
6. Run `npm run dev` and open http://localhost:3000.

### Environment variables
- `DATABASE_URL`: Neon PostgreSQL connection string.
- `GIT_COMMIT_SHA`: optional deployment commit identifier.

### API endpoints
- `GET /api/health` – health status, roll number, problem number and commit.
- `POST /api/estimate` – accepts workload JSON and returns recommendation, cost breakdown and scaling simulation.
- `GET /api/scenarios` – list saved scenarios.
- `POST /api/scenarios` – save a scenario.
- `GET /api/scenarios/compare?ids=1,2` – retrieve two saved scenarios for comparison.

Example request:
```json
{
  "users": 200,
  "traffic": [8,6,5,4,4,8,20,35,55,70,85,90,80,75,82,95,100,88,65,45,30,20,14,10],
  "storageGb": 100,
  "dataOutGb": 50,
  "osControlNeeded": false,
  "dataMustStayOnCampus": false
}
```

## 6. Important links
- Live demo: ADD DEPLOYED FRONTEND URL
- Health: ADD BACKEND /api/health URL
- GitHub: ADD PUBLIC REPOSITORY URL
- Demo video: ADD 2–3 MINUTE VIDEO URL

## 7. Declaration
This project must be reviewed, understood, tested and customized by the student. Declare all AI tools used and describe what they were used for. Do not submit code you cannot explain.
