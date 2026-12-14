# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Use React route components for the four API capabilities and a shared API client for every fetch. Keep loading, empty, success, and error presentation separate from API transport.
- Logic tier decision: Use Express routes and small services to validate requests, enforce the API contract, and translate Mongoose results or failures into deliberate HTTP responses.
- Data tier decision: Use Mongoose schemas with required fields and references, plus one idempotent seed function that creates OctoFit fixtures without replacing unrelated data.
- Activity tracking approach: Validate ObjectIds and existing user/team references before creating an activity. Compute positive points and the occurrence date in the logic tier, then persist and return the API-shaped activity.
- Team management approach: Require a team name and mascot, default members to an empty array, validate submitted member IDs, and return team records through dedicated team routes.
- Leaderboard approach: Aggregate activity points by team, sort teams highest total first, and add a one-based rank to each `{ teamName, totalPoints, rank }` entry.
- Workout suggestions approach: Resolve the user by seeded email, derive the suggested focus from the user's fitness goal or recent activity type, choose matching workouts, and explain the match in a reason. Return a 4xx response for an unknown email.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Meaning: Mongoose validation and idempotent seed behavior are failing or passing at the data tier.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Meaning: Express routes, request validation, aggregation, and workout matching are failing or passing at the logic tier.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Meaning: React routes and the shared API client are failing or passing at the presentation tier, including loading, empty, and error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Meaning: Backend TypeScript and route/service types compile successfully when this passes.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Meaning: React and TypeScript presentation code, imports, and Vite bundling compile successfully when this passes.
