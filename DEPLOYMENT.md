# Deploying to Vercel

Deploy the backend and frontend as two Vercel projects from the same Git repository.

## 1. Prepare MongoDB

Use MongoDB Atlas (its free tier is sufficient for a small demo). Create a database user and database, then copy the Atlas connection string. Vercel Hobby does not provide a fixed outbound IP for this setup, so Atlas may require allowing `0.0.0.0/0`. If you do this, use a dedicated database user with only the permissions this app needs and a strong unique password; never put the connection string in frontend variables.

Do not commit database credentials or the JWT secret. The backend `.env` file is ignored by Git.

## 2. Deploy the backend

1. Import the repository into Vercel and set **Root Directory** to `backend`.
2. Deploy the project. Vercel detects and deploys the default-exported Express app in `backend/src/app.ts` as a serverless function.
3. In the Vercel project settings, add these environment variables for Production (and Preview if needed):
   - `DB_URL`: MongoDB Atlas connection string.
   - `JWT_SECRET`: a long, unique random secret.
   - `FRONTEND_URLS`: comma-separated frontend origins, for example `https://your-frontend.vercel.app`. A wildcard such as `https://*.vercel.app` is supported for preview deployments.
4. Redeploy after setting the variables.

The API is available under `https://your-backend.vercel.app/api`, for example `/api/user/login` and `/api/fetch`.

## 3. Deploy the frontend

1. Create a second Vercel project using the same repository and set **Root Directory** to `frontend`.
2. Add the Production environment variable `VITE_API_BASE_URL` with the backend API base URL, for example `https://your-backend.vercel.app/api`.
3. Deploy the frontend.
4. Add the resulting frontend origin to the backend's `FRONTEND_URLS` variable and redeploy the backend.

The frontend rewrite serves the React app for routes such as `/login`, `/signup`, and `/dashboard`.

## Local development

- Start the backend from `backend` with `npm run dev`.
- Start the frontend from `frontend` with `npm run dev`. The Vite proxy forwards `/api` requests to `http://localhost:4001`.

Create/update/delete endpoints remain admin-only as enforced by the backend. Signup creates a regular user.
